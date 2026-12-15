import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const rzpKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');

    if (!rzpKeySecret) {
      throw new Error('Missing RAZORPAY_KEY_SECRET in Supabase Edge Function Secrets.');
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

    const {
      order_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      mode,
      upi_provider,
      upi_vpa,
    } = await req.json();

    if (!order_id) {
      return new Response(
        JSON.stringify({ error: 'order_id is required.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: order, error: orderErr } = await adminClient
      .from('orders')
      .select('id, order_number, user_id, razorpay_order_id, razorpay_payment_id, total_amount_inr, payment_method, payment_status')
      .eq('id', order_id)
      .single();

    if (orderErr || !order) {
      return new Response(JSON.stringify({ error: 'Order not found.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (order.user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'Forbidden.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Strict In-App Test-Mode UPI/QR verification (ONLY allowed when RAZORPAY_KEY_ID is a Test Key rzp_test_*)
    if (mode === 'in_app_test_upi') {
      const rzpKeyId = Deno.env.get('RAZORPAY_KEY_ID') || '';
      if (rzpKeyId && !rzpKeyId.startsWith('rzp_test_')) {
        return new Response(
          JSON.stringify({ error: 'In-app Test UPI simulation is strictly disabled in Live Mode.' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      if (order.payment_method !== 'razorpay') {
        return new Response(
          JSON.stringify({ error: 'Order is not a Razorpay/UPI order.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      if (order.payment_status === 'paid' && order.razorpay_payment_id) {
        return new Response(
          JSON.stringify({
            verified: true,
            already_verified: true,
            order_id: order.id,
            order_number: order.order_number,
            payment_status: 'paid',
            status: 'confirmed',
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const safeProvider = String(upi_provider || 'qr')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 20) || 'qr';
      const syntheticPayId = `pay_test_${safeProvider}_${Date.now()}`;
      const rzpOrdRef = razorpay_order_id || order.razorpay_order_id || `order_test_${order.order_number}`;
      const signedRef = await computeHmacSha256Hex(rzpKeySecret, `${rzpOrdRef}|${syntheticPayId}`);

      const { error: inAppUpdErr } = await adminClient
        .from('orders')
        .update({
          status: 'confirmed',
          payment_status: 'paid',
          razorpay_order_id: rzpOrdRef,
          razorpay_payment_id: syntheticPayId,
          razorpay_signature: signedRef,
          notes: `In-app Razorpay Test UPI (${safeProvider.toUpperCase()}${upi_vpa ? ` · ${String(upi_vpa).slice(0, 60)}` : ''}) · ₹0 bank debit`,
        })
        .eq('id', order.id);

      if (inAppUpdErr) throw inAppUpdErr;

      return new Response(
        JSON.stringify({
          verified: true,
          in_app_test_mode: true,
          order_id: order.id,
          order_number: order.order_number,
          razorpay_payment_id: syntheticPayId,
          payment_status: 'paid',
          status: 'confirmed',
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(
        JSON.stringify({ error: 'Missing required Razorpay verification payload.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (order.razorpay_order_id !== razorpay_order_id) {
      return new Response(
        JSON.stringify({ error: 'Mismatched Razorpay order identifier.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Idempotent guard: already verified cleanly
    if (order.payment_status === 'paid' && order.razorpay_payment_id === razorpay_payment_id) {
      return new Response(
        JSON.stringify({
          verified: true,
          already_verified: true,
          order_id: order.id,
          order_number: order.order_number,
          payment_status: 'paid',
          status: 'confirmed',
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const expectedSig = await computeHmacSha256Hex(
      rzpKeySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`
    );

    if (!timingSafeEqual(expectedSig, String(razorpay_signature))) {
      await adminClient
        .from('orders')
        .update({ payment_status: 'failed' })
        .eq('id', order.id);

      return new Response(
        JSON.stringify({ verified: false, error: 'Invalid Razorpay signature.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Cross-check payment state & amount directly with Razorpay REST API when RAZORPAY_KEY_ID is configured
    const rzpKeyId = Deno.env.get('RAZORPAY_KEY_ID');
    if (rzpKeyId) {
      const rzpResp = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, {
        headers: {
          Authorization: `Basic ${btoa(`${rzpKeyId}:${rzpKeySecret}`)}`,
        },
      });
      if (rzpResp.ok) {
        const paymentObj = await rzpResp.json();
        const expectedPaise = Math.round(Number(order.total_amount_inr || 0) * 100);
        if (
          paymentObj.order_id !== razorpay_order_id ||
          paymentObj.currency !== 'INR' ||
          (expectedPaise > 0 && Number(paymentObj.amount) !== expectedPaise) ||
          !['captured', 'authorized'].includes(String(paymentObj.status || '').toLowerCase())
        ) {
          await adminClient
            .from('orders')
            .update({ payment_status: 'failed' })
            .eq('id', order.id);

          return new Response(
            JSON.stringify({ verified: false, error: 'Razorpay payment details mismatch.' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }
    }

    const { error: updErr } = await adminClient
      .from('orders')
      .update({
        status: 'confirmed',
        payment_status: 'paid',
        razorpay_payment_id,
        razorpay_signature,
        notes: `Razorpay payment verified (${razorpay_payment_id})`,
      })
      .eq('id', order.id);

    if (updErr) throw updErr;

    return new Response(
      JSON.stringify({
        verified: true,
        order_id: order.id,
        order_number: order.order_number,
        payment_status: 'paid',
        status: 'confirmed',
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Verification error' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
