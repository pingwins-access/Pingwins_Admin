'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import { fetchAdminDataset, formatShortDate } from '../../../lib/adminData';

export default function StickersPage() {
  const [filter, setFilter] = useState('ALL');
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDataset()
      .then((d) => setStickers(d.stickers || []))
      .finally(() => setLoading(false));
  }, []);

  const tags = stickers.map((s) => {
    const p = s.payload || {};
    const prox = String(p.proximity || '').toLowerCase();
    const isActive = prox === 'immediate' || prox === 'near' || prox === 'far';
    const isClaimed = Boolean(p.owner_name || p.item_name);
    const status = isActive
      ? `Active (${prox})`
      : isClaimed
      ? 'Registered'
      : 'Unclaimed';
    return {
      id: s.id,
      uid: s.uid || p.uid || s.serial || s.id,
      itemName: p.item_name || 'Unclaimed Tag',
      ownerName: p.owner_name || 'Unassigned',
      minor: p.minor ? `1:${p.minor}` : '—',
      status,
      lastSeen: formatShortDate(p.last_seen_time || s.updated_at || s.created_at),
      location: p.last_seen_location || 'Active Location',
      nfc: p.nfc_id || s.mac || 'Dual BLE + NFC',
    };
  });

  const filtered = tags.filter((t) => {
    if (filter === 'ACTIVE') return t.status.includes('Active');
    if (filter === 'UNCLAIMED') return t.status === 'Unclaimed';
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Smart Tag & Beacon Registry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Physical BLE + NFC paper-battery asset stickers from Supabase `stickers`
          </p>
        </div>
        <div className="flex gap-2">
          {['ALL', 'ACTIVE', 'UNCLAIMED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filter === f
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-6 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">
              Loading stickers from Supabase...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <AdminEmptyState
            icon="🏷️"
            title={
              tags.length === 0
                ? 'No smart stickers registered yet'
                : 'No stickers matched this filter'
            }
            description={
              tags.length === 0
                ? 'Registered BLE + NFC tags and telemetry updates from mobile apps will appear here.'
                : 'Reset the status filter to view all registered and unclaimed tags.'
            }
            actionLabel={filter !== 'ALL' ? 'Show All Tags' : undefined}
            onAction={filter !== 'ALL' ? () => setFilter('ALL') : undefined}
          />
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Asset ID / UID</th>
                <th className="pb-3 pr-4">Registered Item</th>
                <th className="pb-3 pr-4">Owner Name</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Last Seen Location</th>
                <th className="pb-3 pr-4">Last Seen</th>
                <th className="pb-3">Hardware / NFC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-4 pr-4 font-mono font-bold text-cyan text-[11px]">
                    {t.uid}
                  </td>
                  <td className="py-4 pr-4 font-semibold text-white">
                    {t.itemName}
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{t.ownerName}</td>
                  <td className="py-4 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        t.status.includes('Active')
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : t.status === 'Unclaimed'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-slate-700 text-slate-300 border-slate-600'
                      }`}
                    >
                      {t.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-slate-400 max-w-xs truncate">
                    {t.location}
                  </td>
                  <td className="py-4 pr-4 text-slate-400">{t.lastSeen}</td>
                  <td className="py-4 text-slate-400 font-mono text-[10px]">
                    {t.nfc} ({t.minor})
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
