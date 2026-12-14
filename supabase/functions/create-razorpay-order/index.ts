import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const rzpKeyId = Deno.env.get('RAZORPAY_KEY_ID');
    const rzpKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');

    if (!rzpKeyId || !rzpKeySecret) {
      throw new Error(
        'Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in Supabase Edge Function Secrets.'
      );
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized session.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { order_id } = await req.json();
    if (!order_id) {
      return new Response(JSON.stringify({ error: 'order_id is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch authoritative server-computed order total using service role
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: order, error: orderErr } = await adminClient
      .from('orders')
      .select('id, order_number, user_id, total_amount_inr, payment_method, payment_status')
      .eq('id', order_id)
      .single();

    if (orderErr || !order) {
      return new Response(JSON.stringify({ error: 'Order not found.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (order.user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'Forbidden: order belongs to another user.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (order.payment_method !== 'razorpay' || order.payment_status !== 'pending') {
      return new Response(
        JSON.stringify({ error: 'Order is not eligible for Razorpay initiation.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const amountPaise = Math.round(Number(order.total_amount_inr) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
      throw new Error('Invalid server order total.');
    }

    const basicAuth = btoa(`${rzpKeyId}:${rzpKeySecret}`);
    const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: order.order_number,
        notes: {
          vaurel_order_id: order.id,
          vaurel_order_number: order.order_number,
          customer_id: user.id,
        },
      }),
    });

    const rzpData = await rzpResp.json();
    if (!rzpResp.ok) {
      throw new Error(rzpData?.error?.description || 'Failed to create Razorpay order.');
    }

    await adminClient
      .from('orders')
      .update({ razorpay_order_id: rzpData.id })
      .eq('id', order.id);

    return new Response(
      JSON.stringify({
        razorpay_order_id: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency,
        key_id: rzpKeyId,
        order_number: order.order_number,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
