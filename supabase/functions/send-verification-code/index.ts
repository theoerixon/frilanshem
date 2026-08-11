import { createClient } from 'npm:@supabase/supabase-js@2'
import { getAuthUser } from '../_shared/auth.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, user_id, full_name } = await req.json()

    if (!email || !user_id) {
      return new Response(JSON.stringify({ error: 'Email and user_id required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const userId = String(user_id).trim()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: authUser, error: authUserError } = await supabase.auth.admin.getUserById(userId)
    const realUser = authUser?.user

    if (authUserError || !realUser) {
      console.warn('Blocked verification code for non-existing auth user', { user_id: userId })
      return new Response(
        JSON.stringify({
          error: 'account_not_available',
          message: 'Det finns redan ett konto med denna e-postadress. Logga in istället eller använd återställ lösenord.',
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (realUser.email?.toLowerCase() !== normalizedEmail) {
      console.warn('Blocked verification code for mismatched auth user email', { user_id: userId })
      return new Response(JSON.stringify({ error: 'Invalid verification session' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (realUser.email_confirmed_at) {
      return new Response(
        JSON.stringify({
          error: 'already_verified',
          message: 'Din e-postadress är redan verifierad. Logga in direkt.',
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    // Authorization: either the caller holds a session for this exact user,
    // or this is a brand new signup still inside the verification window.
    const caller = await getAuthUser(req)
    const createdAt = realUser.created_at ? new Date(realUser.created_at).getTime() : 0
    const isFreshSignup = createdAt > 0 && Date.now() - createdAt < 24 * 60 * 60 * 1000

    if (caller && caller.id !== userId) {
      console.warn('Blocked verification code requested for another user', { user_id: userId })
      return new Response(JSON.stringify({ error: 'Invalid verification session' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!caller && !isFreshSignup) {
      console.warn('Blocked verification code outside signup window', { user_id: userId })
      return new Response(JSON.stringify({ error: 'Invalid verification session' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Rate-limit: block if too many codes sent recently
    const now = Date.now()
    const { data: recent } = await supabase
      .from('custom_email_verifications')
      .select('created_at')
      .eq('user_id', userId)
      .eq('type', 'signup')
      .gte('created_at', new Date(now - 15 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(10)

    if (recent && recent.length > 0) {
      const lastSent = new Date(recent[0].created_at as string).getTime()
      const secondsSinceLast = Math.floor((now - lastSent) / 1000)
      if (secondsSinceLast < 30) {
        return new Response(
          JSON.stringify({
            error: 'rate_limited',
            reason: 'cooldown',
            retry_after: 30 - secondsSinceLast,
            message: `Vänta ${30 - secondsSinceLast}s innan du begär en ny kod.`,
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(30 - secondsSinceLast) } },
        )
      }
      if (recent.length >= 5) {
        const oldest = new Date(recent[recent.length - 1].created_at as string).getTime()
        const retryAfter = Math.max(60, Math.ceil((oldest + 15 * 60 * 1000 - now) / 1000))
        return new Response(
          JSON.stringify({
            error: 'rate_limited',
            reason: 'blocked',
            retry_after: retryAfter,
            message: 'Du har begärt för många koder. Försök igen om en stund.',
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(retryAfter) } },
        )
      }
    }

    // Generate 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString()

    // Expire in 60 minutes
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()

    // Save code
    await supabase.from('custom_email_verifications').insert({
      user_id: userId,
      email: normalizedEmail,
      code,
      type: 'signup',
      expires_at: expiresAt,
    })

    // Transactional emails require an unsubscribe token for safe delivery.
    // Reuse one token per email address so retries and repeated signups remain stable.
    const { data: existingUnsubscribeToken, error: unsubscribeTokenReadError } = await supabase
      .from('email_unsubscribe_tokens')
      .select('token')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (unsubscribeTokenReadError) {
      console.error('Failed to read unsubscribe token', unsubscribeTokenReadError)
      return new Response(JSON.stringify({ error: 'Failed to prepare email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let unsubscribeToken = existingUnsubscribeToken?.token as string | undefined
    if (!unsubscribeToken) {
      const newToken = crypto.randomUUID()
      const { error: unsubscribeTokenInsertError } = await supabase
        .from('email_unsubscribe_tokens')
        .insert({ email: normalizedEmail, token: newToken })

      if (unsubscribeTokenInsertError) {
        if (unsubscribeTokenInsertError.code === '23505') {
          const { data: racedToken, error: racedTokenError } = await supabase
            .from('email_unsubscribe_tokens')
            .select('token')
            .eq('email', normalizedEmail)
            .maybeSingle()

          if (racedTokenError || !racedToken?.token) {
            console.error('Failed to recover unsubscribe token after duplicate insert', racedTokenError)
            return new Response(JSON.stringify({ error: 'Failed to prepare email' }), {
              status: 500,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
          }

          unsubscribeToken = racedToken.token as string
        } else {
          console.error('Failed to create unsubscribe token', unsubscribeTokenInsertError)
          return new Response(JSON.stringify({ error: 'Failed to prepare email' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }
      } else {
        unsubscribeToken = newToken
      }
    }

    // Send email via queue
    const html = `<!DOCTYPE html>
<html lang="sv">
<head><meta charset="UTF-8"><title>Verifiera din e-postadress</title></head>
<body style="background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;margin:0;padding:0;">
  <div style="max-width:480px;margin:0 auto;padding:40px 32px;">
    <img src="https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png" alt="Frilanshem" style="height:40px;margin-bottom:24px;">
    <h1 style="font-size:22px;font-weight:bold;color:hsl(240,6%,10%);margin:0 0 16px;letter-spacing:-0.02em;">Verifiera din e-postadress</h1>
    <p style="font-size:15px;color:hsl(240,4%,46%);line-height:1.6;margin:0 0 28px;">
      Tack för att du registrerade dig hos Frilanshem! Ange koden nedan i appen för att verifiera din e-postadress för <strong>${normalizedEmail}</strong> och komma igång.
    </p>
    <div style="font-family:Courier,monospace;font-size:32px;font-weight:bold;color:hsl(240,6%,10%);margin:0 0 24px;letter-spacing:0.2em;text-align:center;padding:16px 0;background-color:#f5f5f5;border-radius:10px;">
      ${code}
    </div>
    <p style="font-size:13px;color:hsl(240,4%,46%);line-height:1.5;margin:0 0 24px;">
      Koden är giltig i 60 minuter. Om du inte ser något mejl i inkorgen, kontrollera skräpposten eller begär en ny kod direkt i registreringsflödet.
    </p>
    <p style="font-size:12px;color:#999999;margin:32px 0 0;">
      Om du inte skapade ett konto kan du ignorera detta mejl.
    </p>
  </div>
</body>
</html>`

    const text = `Tack för att du registrerade dig hos Frilanshem!\n\nDin verifieringskod: ${code}\n\nAnge koden i appen för att verifiera din e-postadress för ${normalizedEmail}.\nKoden är giltig i 60 minuter.\n\nOm du inte skapade ett konto kan du ignorera detta mejl.`

    const messageId = crypto.randomUUID()

    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: 'signup_custom',
      recipient_email: normalizedEmail,
      status: 'pending',
    })

    const { error: enqueueError } = await supabase.rpc('enqueue_email', {
      queue_name: 'transactional_emails',
      payload: {
        message_id: messageId,
        idempotency_key: `signup-code-${userId}-${code}`,
        to: normalizedEmail,
        from: 'Frilanshem <noreply@frilanshem.se>',
        sender_domain: 'notify.frilanshem.se',
        subject: 'Din verifieringskod – Frilanshem',
        html,
        text,
        purpose: 'transactional',
        label: 'signup_custom',
        unsubscribe_token: unsubscribeToken,
        queued_at: new Date().toISOString(),
      },
    })

    if (enqueueError) {
      console.error('Failed to enqueue verification email', enqueueError)
      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
