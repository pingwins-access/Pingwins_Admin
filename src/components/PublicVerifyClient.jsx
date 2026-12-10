'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { formatShortDate } from '../lib/adminData';

function isArtworkCategory(category) {
  const lower = String(category || '').toLowerCase();
  if (!lower) return true;
  return (
    lower.includes('art') ||
    lower.includes('paint') ||
    lower.includes('sculpt') ||
    lower.includes('canvas') ||
    lower.includes('print') ||
    lower.includes('gallery') ||
    lower.includes('photo') ||
    lower.includes('draw') ||
    lower.includes('mixed media')
  );
}

async function lookupPublicRecord(rawId) {
  const clean = (rawId || '').trim();
  if (!clean) return { status: 'empty' };

  // 0. Try privacy-safe SECURITY DEFINER RPC first (bypasses anon RLS safely)
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      'lookup_public_provenance',
      { p_query: clean }
    );
    if (!rpcError && rpcData) {
      return {
        status: rpcData.is_claimed === false ? 'unclaimed' : 'verified',
        record: {
          pingwinsId: rpcData.pingwins_id || clean,
          certificateNumber: rpcData.certificate_number || undefined,
          title: rpcData.title || 'Authenticated Asset',
          artist: rpcData.artist || 'Verified Maker',
          medium: rpcData.medium || 'Registered Asset',
          isArtwork: Boolean(rpcData.is_artwork),
          registeredBy: rpcData.registered_by || 'Self-registered',
          registeredOn: formatShortDate(rpcData.registered_on),
          photoUrl: rpcData.photo_url || null,
          registryStatus:
            rpcData.is_claimed === false
              ? 'Authentic Tag — Awaiting Registration'
              : 'Verified Active Provenance',
        },
      };
    }
  } catch {
    // Fall through to direct table lookup
  }

  const upper = clean.toUpperCase();
  const candidates = new Set([clean, upper]);
  const serialMatch = upper.match(/^(?:PW|PINGWINS)-0*(\d+)$/);
  let parsedMinor = null;
  if (serialMatch?.[1]) {
    parsedMinor = parseInt(serialMatch[1], 10);
    const padded = String(parsedMinor).padStart(6, '0');
    candidates.add(`PW-${padded}`);
    candidates.add(`PW-${parsedMinor}`);
    candidates.add(`PINGWINS-${padded}`);
    candidates.add(`PINGWINS-${parsedMinor}`);
  }
  const candidateList = Array.from(candidates);

  // 1. Check artwork_sales (selecting ONLY privacy-safe public provenance columns)
  try {
    const orClauses = candidateList
      .flatMap((id) => [`sticker_uid.ilike.${id}`, `certificate_number.ilike.${id}`])
      .join(',');
    const { data, error } = await supabase
      .from('artwork_sales')
      .select(
        'id, certificate_number, sticker_uid, sticker_id, artwork_title, artist_name, medium, registered_by, created_at'
      )
      .or(orClauses)
      .limit(1);

    if (!error && data && data.length > 0) {
      const row = data[0];
      return {
        status: 'verified',
        record: {
          pingwinsId: row.sticker_uid || clean,
          certificateNumber: row.certificate_number || row.id,
          title: row.artwork_title || 'Authenticated Artwork',
          artist: row.artist_name || 'Verified Artist',
          medium: row.medium || 'Original Artwork',
          isArtwork: true,
          registeredBy: row.registered_by || 'Self-registered',
          registeredOn: formatShortDate(row.created_at),
          registryStatus: 'Verified Active Provenance',
        },
      };
    }
  } catch {
    // Fall through to stickers lookup
  }

  // 2. Check stickers registry (stripping private owner_name and location)
  try {
    const stickerClauses = [
      ...candidateList.flatMap((id) => [
        `uid.ilike.${id}`,
        `serial.ilike.${id}`,
        `payload->>nfc_id.ilike.${id}`,
        `payload->>uid.ilike.${id}`,
        `payload->>certificate_number.ilike.${id}`,
      ]),
      ...(parsedMinor !== null ? [`payload->>minor.eq.${parsedMinor}`] : []),
    ].join(',');

    const { data: stData, error: stError } = await supabase
      .from('stickers')
      .select('id, uid, serial, payload, created_at')
      .or(stickerClauses)
      .limit(1);

    if (!stError && stData && stData.length > 0) {
      const s = stData[0];
      const p = s.payload || {};
      const isClaimed = Boolean(p.item_name || p.owner_name);
      const isArt = isArtworkCategory(p.category);
      return {
        status: isClaimed ? 'verified' : 'unclaimed',
        record: {
          pingwinsId: s.uid || p.uid || s.serial || clean,
          certificateNumber: p.certificate_number || `CERT-${clean.toUpperCase()}`,
          title: p.item_name || 'Unclaimed PINGWINS Smart Tag',
          artist: p.brand || (isArt ? 'Original Creation' : 'Verified Brand'),
          medium: p.category || (isArt ? 'Fine Art' : 'Registered Asset'),
          isArtwork: isArt,
          registeredBy: p.registered_by || 'Self-registered',
          registeredOn: formatShortDate(s.created_at),
          photoUrl:
            p.photo_url ||
            p.photo_path ||
            (p.photo_base64
              ? `data:image/jpeg;base64,${p.photo_base64}`
              : null),
          registryStatus: isClaimed
            ? 'Verified Active Provenance'
            : 'Authentic Tag — Awaiting Registration',
        },
      };
    }
  } catch {
    // Fall through to not found
  }

  return { status: 'not_found', query: clean };
}

export default function PublicVerifyClient({ initialId = '' }) {
  const [query, setQuery] = useState(initialId);
  const [loading, setLoading] = useState(Boolean(initialId));
  const [result, setResult] = useState({ status: 'empty' });

  const runLookup = async (targetId) => {
    const clean = (targetId || '').trim();
    if (!clean) {
      setResult({ status: 'empty' });
      return;
    }
    setLoading(true);
    try {
      const res = await lookupPublicRecord(clean);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(initialId);
    if (initialId) {
      runLookup(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runLookup(query);
  };

  return (
    <div className="min-h-screen bg-[#070604] text-[#F5EFE6] relative overflow-x-hidden flex flex-col">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />

      <header className="border-b border-[#241E14] bg-[#070604]/90 backdrop-blur-xl relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/pingwins-emblem.png"
              alt="PINGWINS"
              className="w-9 h-9 rounded-xl border border-[#D4AF37]/35 object-cover"
            />
            <div>
              <span className="text-sm font-black tracking-[0.22em] text-white block leading-none">
                PINGWINS
              </span>
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#C8A64B] uppercase block mt-1">
                Global Provenance Registry
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl bg-[#15120B] hover:bg-[#1E1910] border border-[#2F2719] text-xs font-bold text-[#E6C76B] transition"
          >
            ← Back to PINGWINS.io
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#15110A] border border-[#D4AF37]/30 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C76B] mb-4">
            Official Public Verification
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Verify PINGWINS Provenance
          </h1>
          <p className="text-xs sm:text-sm text-[#A89E8E] mt-2.5 max-w-xl mx-auto leading-relaxed">
            Inspect authentic artwork details and registering gallery attribution. Owner identity, purchase pricing, and location remain strictly private.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#110E09] border border-[#282116] rounded-2xl p-3 flex flex-col sm:flex-row gap-2.5 mb-8"
        >
          <input
            type="text"
            placeholder="Enter PINGWINS ID or Certificate ID (e.g. PW-000001 or PW-CERT-...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-[#080705] border border-[#2A2216] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-[#6A6154] outline-none"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] font-black text-xs tracking-wide transition disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify ID'}
          </button>
        </form>

        {loading && (
          <div className="bg-[#110E09] border border-[#282116] rounded-3xl p-12 text-center space-y-3">
            <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">
              Querying PINGWINS Global Registry...
            </p>
          </div>
        )}

        {!loading && result.status === 'empty' && (
          <div className="bg-[#110E09] border border-dashed border-[#2F2719] rounded-3xl p-10 text-center">
            <p className="text-sm font-bold text-white">
              Tap a PINGWINS Smart Sticker or Enter an ID
            </p>
            <p className="text-xs text-[#9E9484] mt-2 max-w-md mx-auto">
              Every official NFC tag encodes a permanent link like{' '}
              <span className="font-mono text-[#E6C76B]">
                pingwins.io/verify?id=PW-000001
              </span>{' '}
              to verify authenticity anytime.
            </p>
          </div>
        )}

        {!loading && result.status === 'not_found' && (
          <div className="bg-[#110E09] border border-amber-500/30 rounded-3xl p-8 text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider text-amber-300 mb-3">
              No Registered Record Yet
            </span>
            <h2 className="text-lg font-black text-white font-mono">
              {result.query}
            </h2>
            <p className="text-xs text-[#A89E8E] mt-2 max-w-md mx-auto leading-relaxed">
              This PINGWINS ID does not have a published asset record yet. If this is a newly delivered smart sticker, scan it inside the PINGWINS mobile app to link it to your artwork.
            </p>
          </div>
        )}

        {!loading &&
          (result.status === 'verified' || result.status === 'unclaimed') &&
          result.record && (
            <div className="bg-gradient-to-b from-[#16120B] to-[#0E0B07] border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#262015]">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#D4AF37]">
                    Digital Certificate · Official Proof of Ownership
                  </span>
                  <h2 className="text-2xl font-black text-white mt-1.5">
                    {result.record.title}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                    result.status === 'verified'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {result.record.registryStatus}
                </span>
              </div>

              {result.record.photoUrl && (
                <div className="mt-6 rounded-2xl overflow-hidden border border-[#282116] bg-black max-h-72 flex items-center justify-center">
                  <img
                    src={result.record.photoUrl}
                    alt={result.record.title}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    PINGWINS ID
                  </p>
                  <p className="text-sm font-mono font-bold text-[#E6C76B] mt-1">
                    {result.record.pingwinsId}
                  </p>
                </div>

                {result.record.certificateNumber && (
                  <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                      Certificate ID
                    </p>
                    <p className="text-sm font-mono font-bold text-white mt-1">
                      {result.record.certificateNumber}
                    </p>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    Registered By
                  </p>
                  <p className="text-sm font-bold text-white mt-1">
                    {result.record.registeredBy}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    {result.record.isArtwork === false ? 'Brand / Maker' : 'Artist / Creator'}
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {result.record.artist}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    {result.record.isArtwork === false ? 'Category' : 'Medium / Category'}
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {result.record.medium}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    Registered On
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {result.record.registeredOn}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0906] border border-[#231D13]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8475]">
                    Issuer
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    PINGWINS Global Registry
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#262015] flex items-center justify-between text-[11px] text-[#8E8475]">
                <span>Owner identity &amp; location kept private</span>
                <span className="font-mono text-[#C6B89E]">
                  {result.record.certificateNumber}
                </span>
              </div>
            </div>
          )}
      </main>
    </div>
  );
}
