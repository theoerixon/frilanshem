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

    // Find the code
    const { data: verification, error: findError } = await supabase
      .from('custom_email_verifications')
      .select('*')
      .eq('email', email)
      .eq('code', code)
      .eq('type', 'signup')
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (findError || !verification) {
      return new Response(JSON.stringify({ error: 'Invalid or expired code' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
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
