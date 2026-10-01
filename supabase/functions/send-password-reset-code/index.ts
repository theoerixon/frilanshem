import { createClient } from 'npm:@supabase/supabase-js@2'
import { premiumCodeEmail } from '../_shared/premium-email.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email } = await req.json()

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()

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

    // Find user by email using admin listing
    let targetUserId: string | null = null
    let page = 1
    while (page <= 20 && !targetUserId) {
      const { data: list, error: listErr } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
      if (listErr) break
      const match = list.users.find((u) => u.email?.toLowerCase() === normalizedEmail)
      if (match) targetUserId = match.id
      if (!list.users.length || list.users.length < 200) break
      page += 1
    }

    // Always return generic success to avoid email enumeration.
    // Only actually send if user exists.
    if (!targetUserId) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Rate-limit
    const now = Date.now()
    const { data: recent } = await supabase
      .from('custom_email_verifications')
      .select('created_at')
      .eq('user_id', targetUserId)
      .eq('type', 'password_reset')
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
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
      if (recent.length >= 5) {
        return new Response(
          JSON.stringify({
            error: 'rate_limited',
            reason: 'blocked',
            retry_after: 600,
            message: 'Du har begärt för många koder. Försök igen om en stund.',
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
    }

    const code = Math.floor(1000 + Math.random() * 9000).toString()
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()

    await supabase.from('custom_email_verifications').insert({
      user_id: targetUserId,
      email: normalizedEmail,
      code,
      type: 'password_reset',
      expires_at: expiresAt,
    })

    // Unsubscribe token (reuse)
    const { data: existingToken } = await supabase
      .from('email_unsubscribe_tokens')
      .select('token')
      .eq('email', normalizedEmail)
      .maybeSingle()

    let unsubscribeToken = existingToken?.token as string | undefined
    if (!unsubscribeToken) {
      const newToken = crypto.randomUUID()
      const { error: insErr } = await supabase
        .from('email_unsubscribe_tokens')
        .insert({ email: normalizedEmail, token: newToken })
      if (insErr && insErr.code === '23505') {
        const { data: raced } = await supabase
          .from('email_unsubscribe_tokens')
          .select('token')
          .eq('email', normalizedEmail)
          .maybeSingle()
        unsubscribeToken = raced?.token as string
      } else {
        unsubscribeToken = newToken
      }
    }

    const html = premiumCodeEmail("Återställ ditt lösenord", `Vi tog emot en begäran om att återställa lösenordet för <strong style="color:#ffffff;">${normalizedEmail}</strong>. Ange koden i appen för att välja ett nytt lösenord.`, code, "Koden är giltig i 30 minuter. Om du inte begärde en återställning kan du ignorera mejlet — ditt lösenord ändras inte.")

    const text = `Återställ ditt lösenord\n\nDin verifieringskod: ${code}\n\nAnge koden i appen för att välja ett nytt lösenord för ${normalizedEmail}.\nKoden är giltig i 30 minuter.\n\nOm du inte begärde en återställning kan du ignorera detta mejl.`

    const messageId = crypto.randomUUID()

    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: 'password_reset_custom',
      recipient_email: normalizedEmail,
      status: 'pending',
    })

    const { error: enqueueError } = await supabase.rpc('enqueue_email', {
      queue_name: 'transactional_emails',
      payload: {
        message_id: messageId,
        idempotency_key: `pwreset-code-${targetUserId}-${code}`,
        to: normalizedEmail,
        from: 'Frilanshem <noreply@frilanshem.se>',
        sender_domain: 'notify.frilanshem.se',
        subject: 'Återställ ditt lösenord – Frilanshem',
        html,
        text,
        purpose: 'transactional',
        label: 'password_reset_custom',
        unsubscribe_token: unsubscribeToken,
        queued_at: new Date().toISOString(),
      },
    })

    if (enqueueError) {
      console.error('Failed to enqueue reset email', enqueueError)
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
