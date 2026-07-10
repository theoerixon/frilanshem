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
    const { email, code, new_password } = await req.json()

    if (!email || !code || !new_password) {
      return new Response(JSON.stringify({ error: 'Email, code and new_password required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const normalizedCode = String(code).trim()
    const newPassword = String(new_password)

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (!/^\d{4}$/.test(normalizedCode)) {
      return new Response(JSON.stringify({ error: 'invalid_code', message: 'Koden måste vara 4 siffror.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (newPassword.length < 6) {
      return new Response(JSON.stringify({ error: 'weak_password', message: 'Lösenordet måste vara minst 6 tecken.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: latest } = await supabase
      .from('custom_email_verifications')
      .select('*')
      .eq('email', normalizedEmail)
      .eq('type', 'password_reset')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!latest) {
      return new Response(
        JSON.stringify({
          error: 'verification_session_missing',
          message: 'Ingen aktiv återställning hittades. Begär en ny kod.',
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.used) {
      return new Response(
        JSON.stringify({ error: 'code_used', message: 'Koden har redan använts. Begär en ny kod.' }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.expires_at && new Date(latest.expires_at).getTime() < Date.now()) {
      return new Response(
        JSON.stringify({ error: 'code_expired', message: 'Koden har gått ut. Begär en ny kod.' }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (latest.code !== normalizedCode) {
      return new Response(
        JSON.stringify({ error: 'invalid_code', message: 'Koden stämmer inte. Kontrollera och försök igen.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const { data: userRes, error: userErr } = await supabase.auth.admin.getUserById(latest.user_id)
    if (userErr || !userRes?.user || userRes.user.email?.toLowerCase() !== normalizedEmail) {
      return new Response(
        JSON.stringify({ error: 'account_not_available', message: 'Kontot hittades inte.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const { error: updateError } = await supabase.auth.admin.updateUserById(latest.user_id, {
      password: newPassword,
      email_confirm: true,
    })

    if (updateError) {
      console.error('Failed to update password:', updateError)
      return new Response(JSON.stringify({ error: 'Failed to update password', message: updateError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    await supabase
      .from('custom_email_verifications')
      .update({ used: true })
      .eq('id', latest.id)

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
