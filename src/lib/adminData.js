import { supabase } from './supabase';

export function formatMoney(cents) {
  const num = Number(cents) || 0;
  return '$' + (num / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatShortDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export async function fetchAdminDataset() {
  const [{ data: sessionData }, stickersRes, ordersRes, salesRes, usersRes] =
    await Promise.all([
      supabase.auth.getSession(),
      supabase.from('stickers').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase
        .from('artwork_sales')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('users').select('*').order('created_at', { ascending: false }),
    ]);

  return {
    session: sessionData?.session || null,
    stickers: stickersRes?.data || [],
    orders: ordersRes?.data || [],
    sales: salesRes?.data || [],
    users: usersRes?.data || [],
    errors: [
      stickersRes?.error?.message,
      ordersRes?.error?.message,
      salesRes?.error?.message,
      usersRes?.error?.message,
    ].filter(Boolean),
  };
}

export async function updateOrderFulfillment(orderId, fields) {
  const payload = {
    updated_at: new Date().toISOString(),
  };
  if (fields.tracking_number !== undefined) {
    payload.tracking_number = fields.tracking_number || null;
  }
  if (fields.tracking_carrier !== undefined) {
    payload.tracking_carrier = fields.tracking_carrier || 'USPS';
  }
  if (fields.shipping_status !== undefined) {
    payload.shipping_status = fields.shipping_status;
    if (fields.shipping_status === 'shipped') {
      payload.shipped_at = new Date().toISOString();
    }
  }

  const { data, error } = await supabase
    .from('orders')
    .update(payload)
    .eq('id', orderId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserHardware(userId, fields) {
  const payload = {};
  if (fields.nfc_id !== undefined) {
    payload.nfc_id = (fields.nfc_id || '').trim() || null;
  }
  if (fields.sticker_count !== undefined) {
    const parsed = parseInt(String(fields.sticker_count), 10);
    payload.sticker_count = Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
  }
  if (fields.role !== undefined) {
    payload.role = fields.role;
  }

  const { data, error } = await supabase
    .from('users')
    .update(payload)
    .eq('userid', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function submitContactInquiry({ name, email, company, message }) {
  const cleanEmail = (email || '').trim();
  const cleanName = (name || '').trim();
  const cleanMessage = (message || '').trim();

  if (!cleanEmail || !cleanMessage) {
    throw new Error('Please enter both your email and inquiry details.');
  }

  try {
    const { error } = await supabase.from('contact_inquiries').insert({
      name: cleanName || null,
      email: cleanEmail,
      company: (company || '').trim() || null,
      message: cleanMessage,
      source: 'pingwins.io',
      created_at: new Date().toISOString(),
    });
    if (!error) {
      return { delivered: 'supabase' };
    }
  } catch {
    // Table optional in existing schema; gracefully acknowledge locally.
  }

  return { delivered: 'acknowledged' };
}
