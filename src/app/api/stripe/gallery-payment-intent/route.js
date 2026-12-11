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
    const {
      artworkPriceCents,
      artworkTitle,
      artistName = '',
      medium = '',
      collectorFirstName = '',
      collectorLastName = '',
      collectorName = '',
      collectorEmail,
      collectorAddress = '',
      collectorCity = '',
      collectorState = '',
      collectorPostalCode = '',
      collectorCountry = '',
      registeredBy = '',
      stickerUID = '',
      stickerID = null,
    } = body;

    const fullName =
      collectorName || `${collectorFirstName} ${collectorLastName}`.trim();
    const fullAddress = collectorAddress
      ? `${collectorAddress}${collectorCity ? `, ${collectorCity}` : ''}${
          collectorState ? `, ${collectorState}` : ''
        }${collectorPostalCode ? ` ${collectorPostalCode}` : ''}${
          collectorCountry ? `, ${collectorCountry}` : ''
        }`
      : '';
    const galleryProvenanceName = registeredBy || 'West Gallery';

    if (
      !artworkPriceCents ||
      artworkPriceCents <= 0 ||
      !fullName ||
      !collectorEmail ||
      !artworkTitle
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required artwork details, price, or collector information',
        },
        { status: 400 }
      );
    }

    const proofOfProvenanceCents = Math.round(Number(artworkPriceCents) * 0.03);
    const hardwareFeeCents = 2500;
    const totalCents =
      Number(artworkPriceCents) + hardwareFeeCents + proofOfProvenanceCents;
    const platformCutCents = Math.round(Number(artworkPriceCents) * 0.0275);
    const applicationFeeCents = platformCutCents + hardwareFeeCents;

    let galleryStripeAccountId = null;
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('stripe_account_id')
        .eq('userid', user.id)
        .maybeSingle();
      galleryStripeAccountId = userData?.stripe_account_id ?? null;
    } catch {
      galleryStripeAccountId = null;
    }

    const form = new URLSearchParams();
    form.set('amount', String(totalCents));
    form.set('currency', 'usd');
    form.set('automatic_payment_methods[enabled]', 'true');
    form.set(
      'description',
      `PINGWINS Provenance: ${artworkTitle} (Collector: ${fullName})`
    );
    form.set('metadata[type]', 'artwork_sale');
    form.set('metadata[artwork_title]', String(artworkTitle));
    form.set('metadata[artist_name]', String(artistName));
    form.set('metadata[medium]', String(medium));
    form.set('metadata[collector_name]', String(fullName));
    form.set('metadata[collector_first_name]', String(collectorFirstName));
    form.set('metadata[collector_last_name]', String(collectorLastName));
    form.set('metadata[collector_email]', String(collectorEmail));
    form.set('metadata[collector_address]', String(fullAddress));
    form.set('metadata[registered_by]', String(galleryProvenanceName));
    form.set('metadata[sticker_uid]', String(stickerUID));
    form.set('metadata[sticker_id]', stickerID ? String(stickerID) : '');
    form.set(
      'metadata[live_certificate_url]',
      `https://pingwins.io/verify?id=${encodeURIComponent(stickerUID || 'CERT')}`
    );
    form.set('metadata[gallery_user_id]', user.id);
    form.set('metadata[artwork_price_cents]', String(artworkPriceCents));
    form.set('metadata[hardware_fee_cents]', String(hardwareFeeCents));
    form.set(
      'metadata[proof_of_provenance_cents]',
      String(proofOfProvenanceCents)
    );
    form.set('metadata[application_fee_cents]', String(applicationFeeCents));
    form.set('metadata[total_cents]', String(totalCents));

    const headers = {
      Authorization: `Bearer ${stripeKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    };
    const isDirectCharge = Boolean(
      galleryStripeAccountId && galleryStripeAccountId.startsWith('acct_')
    );
    if (isDirectCharge) {
      form.set('application_fee_amount', String(applicationFeeCents));
      headers['Stripe-Account'] = galleryStripeAccountId;
    }

    const stripeRes = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers,
      body: form.toString(),
    });
    const stripeJson = await stripeRes.json();

    if (!stripeRes.ok) {
      return NextResponse.json(
        {
          error:
            stripeJson?.error?.message ||
            'Stripe rejected payment intent creation.',
        },
        { status: stripeRes.status || 500 }
      );
    }

    return NextResponse.json({
      paymentIntentClientSecret: stripeJson.client_secret,
      paymentIntentId: stripeJson.id,
      totalCents,
      artworkPriceCents: Number(artworkPriceCents),
      hardwareFeeCents,
      proofOfProvenanceCents,
      applicationFeeCents,
      galleryStripeAccountId,
      isDirectCharge,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Internal server error creating payment intent' },
      { status: 500 }
    );
  }
}
