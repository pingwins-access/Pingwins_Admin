'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminEmptyState from '../../components/AdminEmptyState';
import {
  fetchAdminDataset,
  formatMoney,
  formatShortDate,
} from '../../lib/adminData';

export default function DashboardOverview() {
  const [loading, setLoading] = useState(true);
  const [dataset, setDataset] = useState({
    stickers: [],
    orders: [],
    sales: [],
    users: [],
  });
  const [activeModal, setActiveModal] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDataset();
      setDataset(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalVolumeCents = dataset.sales.reduce(
    (sum, s) => sum + (Number(s.artwork_price_cents) || 0),
    0
  );
  const galleriesSet = new Set(
    dataset.sales.map((s) => s.registered_by).filter(Boolean)
  );
  const unfulfilledOrders = dataset.orders.filter(
    (o) => (o.shipping_status || 'unfulfilled') === 'unfulfilled'
  ).length;

  const metrics = [
    {
      title: 'Registered Stickers',
      value: loading ? '…' : String(dataset.stickers.length),
      change: 'Synced with Supabase stickers',
      icon: '🏷️',
      color: 'text-cyan',
    },
    {
      title: 'Certificates Issued',
      value: loading ? '…' : String(dataset.sales.length),
      change: `${galleriesSet.size} active gallery partners`,
      icon: '🎨',
      color: 'text-amber-400',
    },
    {
      title: 'Provenance Volume',
      value: loading ? '…' : formatMoney(totalVolumeCents),
      change: 'Gross artwork sales tracked',
      icon: '💎',
      color: 'text-emerald-400',
    },
    {
      title: 'Tag Orders Queue',
      value: loading ? '…' : String(dataset.orders.length),
      change: `${unfulfilledOrders} unfulfilled shipment(s)`,
      icon: '📦',
      color: 'text-purple-400',
    },
  ];

  const recentCertificates = dataset.sales.slice(0, 10).map((s) => ({
    certId: s.certificate_number || s.id,
    title: s.artwork_title,
    artist: s.artist_name || 'Verified Artist',
    registeredBy: s.registered_by || 'West Gallery',
    collector: s.collector_name,
    value: formatMoney(s.artwork_price_cents),
    hardwareId: s.sticker_uid || s.sticker_id || 'N/A',
    date: formatShortDate(s.created_at),
  }));

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-white tracking-wide">
            Platform Overview
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time art provenance intelligence, tag fleet telemetry & order fulfillment
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={load}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition border border-slate-700"
          >
            Refresh
          </button>
          <Link
            href="/admin/certificates"
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-400/20"
          >
            + View All Certificates
          </Link>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Supabase Live
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="bg-[#161B26] border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {m.title}
                </p>
                <p className={`text-2xl font-black mt-2 ${m.color}`}>{m.value}</p>
                <p className="text-[10px] text-slate-400 mt-1">{m.change}</p>
              </div>
              <span className="text-2xl p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/50">
                {m.icon}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-cyan/10 border border-amber-500/30 rounded-2xl p-6 mb-10 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-[10px] font-black tracking-widest text-amber-400 uppercase">
            Automated Gallery Revenue Split Active
          </span>
          <h4 className="text-sm font-bold text-white mt-1">
            2.75% PINGWINS Platform Fee + $25 Hardware | 0.25% Gallery Bonus Share
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            On every POS artwork checkout, the 0.25% bonus share is automatically routed to connected gallery Stripe accounts.
          </p>
        </div>
        <Link
          href="/admin/galleries"
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition"
        >
          View Payouts →
        </Link>
      </div>

      <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>📜</span> Recent Digital Ownership Certificates Issued
          </h3>
          <span className="text-xs text-slate-400">
            Live from `artwork_sales`
          </span>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">Loading certificates...</p>
          </div>
        ) : recentCertificates.length === 0 ? (
          <AdminEmptyState
            icon="📜"
            title="No digital certificates issued yet"
            description="Digital ownership proofs will appear here automatically after gallery POS sales or collector registrations."
            actionLabel="Refresh Overview"
            onAction={load}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 pr-4">Certificate ID</th>
                  <th className="pb-3 pr-4">Artwork Title</th>
                  <th className="pb-3 pr-4">Artist</th>
                  <th className="pb-3 pr-4">Registered By</th>
                  <th className="pb-3 pr-4">Collector</th>
                  <th className="pb-3 pr-4">Value</th>
                  <th className="pb-3 pr-4">Hardware ID</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentCertificates.map((cert) => (
                  <tr
                    key={cert.certId}
                    className="hover:bg-slate-800/30 transition"
                  >
                    <td className="py-4 pr-4 font-mono font-bold text-cyan">
                      {cert.certId}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-white">
                      {cert.title}
                    </td>
                    <td className="py-4 pr-4 text-slate-300">{cert.artist}</td>
                    <td className="py-4 pr-4 text-amber-300 font-bold">
                      {cert.registeredBy}
                    </td>
                    <td className="py-4 pr-4 text-slate-300">
                      {cert.collector}
                    </td>
                    <td className="py-4 pr-4 font-bold text-white">
                      {cert.value}
                    </td>
                    <td className="py-4 pr-4 font-mono text-[10px] text-slate-400">
                      {cert.hardwareId}
                    </td>
                    <td className="py-4">
                      <button
                        onClick={() => setActiveModal(cert)}
                        className="px-2.5 py-1 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#121622] border border-amber-500/40 rounded-3xl p-8 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
            >
              ✕
            </button>
            <div className="text-center pb-6 border-b border-slate-800">
              <span className="text-3xl">🐧</span>
              <h4 className="text-xl font-black text-amber-400 tracking-widest mt-2 uppercase">
                PINGWINS
              </h4>
              <p className="text-xs text-slate-400 tracking-wider">
                Official Certificate of Provenance
              </p>
            </div>

            <div className="py-6 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">
                  Certificate Number
                </span>
                <span className="text-cyan font-mono font-bold">
                  {activeModal.certId}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">Artwork</span>
                <span className="text-white font-bold">{activeModal.title}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">Artist</span>
                <span className="text-slate-200">{activeModal.artist}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">
                  Registered By
                </span>
                <span className="text-amber-300 font-bold">
                  {activeModal.registeredBy}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">
                  Collector
                </span>
                <span className="text-white">{activeModal.collector}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 uppercase font-bold">
                  Hardware Asset Tag
                </span>
                <span className="text-slate-400 font-mono text-[10px]">
                  {activeModal.hardwareId}
                </span>
              </div>
            </div>

            <a
              href={`https://pingwins.io/verify?id=${encodeURIComponent(activeModal.hardwareId)}`}
              target="_blank"
              rel="noreferrer"
              className="block w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-center text-xs tracking-wider uppercase transition"
            >
              Open Live Public Verification Page ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
