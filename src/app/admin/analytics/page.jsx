'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import { fetchAdminDataset, formatMoney } from '../../../lib/adminData';

export default function AnalyticsPage() {
  const [sales, setSales] = useState([]);
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDataset()
      .then((d) => {
        setSales(d.sales || []);
        setStickers(d.stickers || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalSalesCents = sales.reduce(
    (sum, s) => sum + (Number(s.artwork_price_cents) || 0),
    0
  );
  const avgSaleCents = sales.length
    ? Math.round(totalSalesCents / sales.length)
    : 0;
  const totalProofFeesCents = sales.reduce(
    (sum, s) => sum + (Number(s.proof_of_provenance_cents) || 0),
    0
  );
  const claimedStickers = stickers.filter(
    (s) => s.payload?.owner_name || s.payload?.item_name
  ).length;
  const adoptionPct = stickers.length
    ? ((claimedStickers / stickers.length) * 100).toFixed(1)
    : '0.0';

  // Group sales by Month YYYY
  const monthBuckets = new Map();
  sales.forEach((s) => {
    if (!s.created_at) return;
    const d = new Date(s.created_at);
    if (isNaN(d.getTime())) return;
    const label = d.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    const prev = monthBuckets.get(label) || { month: label, pieces: 0, cents: 0 };
    prev.pieces += 1;
    prev.cents += Number(s.artwork_price_cents) || 0;
    monthBuckets.set(label, prev);
  });

  const bars = Array.from(monthBuckets.values());
  const maxCents = Math.max(...bars.map((b) => b.cents), 1);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Provenance Volume & Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Live growth metrics computed from Supabase `artwork_sales` & `stickers`
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-6">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            Average Artwork Value
          </p>
          <p className="text-2xl font-black text-amber-400 mt-2">
            {loading ? '…' : formatMoney(avgSaleCents)}
          </p>
          <p className="text-xs text-emerald-400 mt-1">
            Across {sales.length} issued certificate(s)
          </p>
        </div>

        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-6">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            Total Proof Fees Collected
          </p>
          <p className="text-2xl font-black text-cyan mt-2">
            {loading ? '…' : formatMoney(totalProofFeesCents)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            3% provenance fee on artwork sales
          </p>
        </div>

        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-6">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            Smart Tag Claim Rate
          </p>
          <p className="text-2xl font-black text-emerald-400 mt-2">
            {loading ? '…' : `${adoptionPct}%`}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {claimedStickers} of {stickers.length} tags bound to assets
          </p>
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white mb-4">
          Monthly Registration Volume
        </h3>
        {loading ? (
          <div className="py-10 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">Calculating volume...</p>
          </div>
        ) : bars.length === 0 ? (
          <AdminEmptyState
            icon="📈"
            title="No provenance volume recorded yet"
            description="Monthly artwork transaction bars and proof-of-provenance fees will appear here once sales are recorded."
          />
        ) : (
          <div className="space-y-4">
            {bars.map((bar) => {
              const pct = Math.max(8, Math.round((bar.cents / maxCents) * 100));
              return (
                <div key={bar.month}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-bold text-white">
                      {bar.month} ({bar.pieces} piece(s))
                    </span>
                    <span className="font-mono text-amber-400 font-bold">
                      {formatMoney(bar.cents)}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan via-amber-400 to-emerald-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
