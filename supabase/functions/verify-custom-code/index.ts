import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, code, user_id } = await req.json()

    if (!email || !code) {
      return new Response(JSON.stringify({ error: 'Email and code required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const normalizedCode = String(code).trim()
    const sessionUserId = user_id ? String(user_id).trim() : null

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Enforce exactly 4 numeric digits
    if (!/^\d{4}$/.test(normalizedCode)) {
      return new Response(JSON.stringify({ error: 'Code must be exactly 4 digits' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Find the latest signup verification row for this verification session.
    let latestQuery = supabase
      .from('custom_email_verifications')
      .select('*')
      .eq('email', normalizedEmail)
      .eq('type', 'signup')
      .order('created_at', { ascending: false })
      .limit(1)

    if (sessionUserId) {
      latestQuery = latestQuery.eq('user_id', sessionUserId)
    }

    const { data: latest } = await latestQuery
      .maybeSingle()

    const nowIso = new Date().toISOString()

    if (!latest) {
      return new Response(
        JSON.stringify({
          error: 'verification_session_missing',
          message: 'Verifieringssessionen hittades inte. Registrera dig på nytt för att få en ny kod.',
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const { data: userRes, error: userReadError } = await supabase.auth.admin.getUserById(latest.user_id)
    const authUser = userRes?.user

    if (userReadError || !authUser) {
      console.warn('Verification attempted for non-existing auth user', { user_id: latest.user_id })
      return new Response(
        JSON.stringify({
          error: 'account_not_available',
          message: 'Kontot kunde inte verifieras. Om e-posten redan är registrerad, logga in eller återställ lösenordet.',
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (authUser.email?.toLowerCase() !== normalizedEmail) {
      return new Response(JSON.stringify({ error: 'Invalid verification session' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (authUser.email_confirmed_at) {
      return new Response(
        JSON.stringify({
          error: 'already_verified',
          message: 'Din e-postadress är redan verifierad. Du kan logga in direkt.',
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.code !== normalizedCode) {
      return new Response(
        JSON.stringify({
          error: 'invalid_code',
          message: 'Koden stämmer inte. Kontrollera siffrorna och försök igen.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.used) {
      return new Response(
        JSON.stringify({
          error: 'code_used',
          message: 'Den här koden har redan använts. Begär en ny kod om du behöver verifiera igen.',
        }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.expires_at && latest.expires_at < nowIso) {
      return new Response(
        JSON.stringify({
          error: 'code_expired',
          message: 'Koden har gått ut. Begär en ny kod för att fortsätta.',
        }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }


    // Confirm email using admin API
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      latest.user_id,
      { email_confirm: true }
    )

    if (updateError) {
      console.error('Failed to confirm email:', updateError)
      return new Response(JSON.stringify({ error: 'Failed to verify email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Mark as used
    await supabase
      .from('custom_email_verifications')
      .update({ used: true })
      .eq('id', latest.id)

    return new Response(JSON.stringify({ success: true, user_id: latest.user_id }), {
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
