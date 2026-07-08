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
    const { email, code } = await req.json()

    if (!email || !code) {
      return new Response(JSON.stringify({ error: 'Email and code required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Enforce exactly 4 numeric digits
    if (!/^\d{4}$/.test(String(code))) {
      return new Response(JSON.stringify({ error: 'Code must be exactly 4 digits' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Find the latest signup verification row for this email
    const { data: latest } = await supabase
      .from('custom_email_verifications')
      .select('*')
      .eq('email', email)
      .eq('type', 'signup')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const nowIso = new Date().toISOString()

    // Check if user is already verified (email confirmed in auth)
    if (latest?.user_id) {
      const { data: userRes } = await supabase.auth.admin.getUserById(latest.user_id)
      if (userRes?.user?.email_confirmed_at) {
        return new Response(
          JSON.stringify({
            error: 'already_verified',
            message: 'Din e-postadress är redan verifierad. Du kan logga in direkt.',
          }),
          { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
      }
    }

    // Find the matching, still-valid code
    const { data: verification } = await supabase
      .from('custom_email_verifications')
      .select('*')
      .eq('email', email)
      .eq('code', code)
      .eq('type', 'signup')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!verification) {
      return new Response(
        JSON.stringify({
          error: 'invalid_code',
          message: 'Koden stämmer inte. Kontrollera siffrorna och försök igen.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (verification.used) {
      return new Response(
        JSON.stringify({
          error: 'code_used',
          message: 'Den här koden har redan använts. Begär en ny kod om du behöver verifiera igen.',
        }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (verification.expires_at && verification.expires_at < nowIso) {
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
      verification.user_id,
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
      .eq('id', verification.id)

    return new Response(JSON.stringify({ success: true, user_id: verification.user_id }), {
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
