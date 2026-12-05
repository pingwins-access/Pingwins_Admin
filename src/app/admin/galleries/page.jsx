'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import { fetchAdminDataset, formatMoney } from '../../../lib/adminData';

export default function GalleriesPage() {
  const [sales, setSales] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDataset()
      .then((d) => {
        setSales(d.sales || []);
        setUsers(d.users || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const galleryMap = new Map();
  users
    .filter((u) => u.business_name)
    .forEach((u) => {
      galleryMap.set(u.business_name, {
        name: u.business_name,
        stripeAccountId: u.userid?.slice(0, 14) || 'Connected',
        artworksCount: 0,
        volumeCents: 0,
        bonusCents: 0,
      });
    });

  sales.forEach((s) => {
    const key = s.registered_by || 'West Gallery';
    const current = galleryMap.get(key) || {
      name: key,
      stripeAccountId: s.gallery_stripe_account_id || 'Direct Split',
      artworksCount: 0,
      volumeCents: 0,
      bonusCents: 0,
    };
    const priceCents = Number(s.artwork_price_cents) || 0;
    const bonusCents = Math.round(priceCents * 0.0025);
    current.artworksCount += 1;
    current.volumeCents += priceCents;
    current.bonusCents += bonusCents;
    if (s.gallery_stripe_account_id) {
      current.stripeAccountId = s.gallery_stripe_account_id;
    }
    galleryMap.set(key, current);
  });

  const galleries = Array.from(galleryMap.values());

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Connected Galleries & Revenue Split
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Stripe Connected accounts, 2.75% platform fee & 0.25% gallery bonus payouts
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-5">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            Fixed Hardware Fee
          </p>
          <p className="text-2xl font-black text-amber-400 mt-1">$25.00</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Charged directly to collector per artwork sale
          </p>
        </div>
        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-5">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            PINGWINS Platform Cut
          </p>
          <p className="text-2xl font-black text-cyan mt-1">2.75%</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Net platform share of artwork sale price
          </p>
        </div>
        <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-5">
          <p className="text-[10px] uppercase font-bold text-slate-400">
            Gallery Bonus Share
          </p>
          <p className="text-2xl font-black text-emerald-400 mt-1">0.25%</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Automatically routed to gallery connected account
          </p>
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-6 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">
              Loading galleries from Supabase...
            </p>
          </div>
        ) : galleries.length === 0 ? (
          <AdminEmptyState
            icon="🏛️"
            title="No connected galleries yet"
            description="Business gallery accounts and 0.25% Stripe payout splits will appear here once galleries register or record artwork sales."
          />
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Gallery Name</th>
                <th className="pb-3 pr-4">Account / Stripe ID</th>
                <th className="pb-3 pr-4">Registered Artworks</th>
                <th className="pb-3 pr-4">Gross Sales Volume</th>
                <th className="pb-3 pr-4">Gallery Bonus Payout (0.25%)</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {galleries.map((g) => (
                <tr key={g.name} className="hover:bg-slate-800/30 transition">
                  <td className="py-4 pr-4 font-bold text-white">{g.name}</td>
                  <td className="py-4 pr-4 font-mono text-cyan text-[11px]">
                    {g.stripeAccountId}
                  </td>
                  <td className="py-4 pr-4 text-slate-300 font-semibold">
                    {g.artworksCount} piece(s)
                  </td>
                  <td className="py-4 pr-4 font-bold text-white">
                    {formatMoney(g.volumeCents)}
                  </td>
                  <td className="py-4 pr-4 text-emerald-400 font-bold">
                    {formatMoney(g.bonusCents)} (0.25%)
                  </td>
                  <td className="py-4">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                      CONNECTED & ACTIVE
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
