import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://eqkcpdnqtwanplwscyco.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxa2NwZG5xdHdhbnBsd3NjeWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzMTYzODgsImV4cCI6MjA4MDg5MjM4OH0.qugZoZ12GTiUAv4xv9wKrp0ZI6gszsqRChmjsJlyHbU';

export async function POST(request) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        { error: 'Stripe secret key is not configured on the server.' },
        { status: 500 }
      );
    }

    const authHeader = request.headers.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Missing Authorization header' },
        { status: 401 }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized user session' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { productId, quantity = 1, shippingAddress, customerName, customerEmail, customerPhone } = body;

    const { data: product, error: prodError } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (prodError || !product) {
      return NextResponse.json(
        { error: 'Selected sticker pack not found.' },
        { status: 404 }
      );
    }

    const qty = Math.max(1, Number(quantity) || 1);
    const subtotalCents = Number(product.price_cents) * qty;
    const registrationFeeCents = Math.round(subtotalCents * 0.03);
    const shippingCents = subtotalCents >= 5000 ? 0 : 499;
    const taxCents = Math.round(subtotalCents * 0.08);
    const totalCents =
      subtotalCents + registrationFeeCents + shippingCents + taxCents;

    const orderNumber = `PW-${Math.floor(100000 + Math.random() * 900000)}`;
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        product_id: product.id,
        product_name: product.name,
        quantity: qty,
        unit_price_cents: product.price_cents,
        subtotal_cents: subtotalCents,
        shipping_cents: shippingCents,
        tax_cents: taxCents,
        total_cents: totalCents,
        status: 'pending',
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone || null,
        shipping_address: shippingAddress,
      })
      .select()
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: orderError?.message || 'Unable to create order record.' },
        { status: 400 }
      );
    }

    const form = new URLSearchParams();
    form.set('amount', String(totalCents));
    form.set('currency', 'usd');
    form.set('automatic_payment_methods[enabled]', 'true');
    form.set('description', `PINGWINS Order ${orderNumber}: ${product.name} x${qty}`);
    form.set('metadata[order_id]', String(order.id));
    form.set('metadata[order_number]', orderNumber);

    const stripeRes = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    const stripeJson = await stripeRes.json();

    if (!stripeRes.ok) {
      return NextResponse.json(
        { error: stripeJson?.error?.message || 'Stripe error creating payment intent.' },
        { status: stripeRes.status || 500 }
      );
    }

    return NextResponse.json({
      paymentIntentClientSecret: stripeJson.client_secret,
      orderId: order.id,
      orderNumber,
      totalCents,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Internal server error creating order payment intent' },
      { status: 500 }
    );
  }
}
