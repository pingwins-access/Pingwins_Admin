'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import { fetchAdminDataset, formatShortDate } from '../../../lib/adminData';
import { supabase } from '../../../lib/supabase';

const DEFAULT_UUIDS = [
  { uuid: '50494E47-5749-4E53-0001-000000000001', label: 'PINGWINS Primary UUID', is_active: true },
  { uuid: '50494E47-5749-4E53-A001-000000000001', label: 'PINGWINS Legacy UUID', is_active: true },
  { uuid: 'E2C56DB5-DFFB-48D2-B060-D0F5A71096E0', label: 'Minew Factory Default', is_active: true },
  { uuid: 'FDA50693-A4E2-4FB1-AFCF-C6EB07647825', label: 'WeChat / Minew Alt', is_active: true },
];

export default function StickersPage() {
  const [filter, setFilter] = useState('ALL');
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uuids, setUuids] = useState(DEFAULT_UUIDS);
  const [newUuid, setNewUuid] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [uuidMsg, setUuidMsg] = useState('');

  const loadUuids = async () => {
    try {
      const { data, error } = await supabase
        .from('beacon_uuids')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        setUuids(data);
      }
    } catch {}
  };

  useEffect(() => {
    fetchAdminDataset()
      .then((d) => setStickers(d.stickers || []))
      .finally(() => setLoading(false));
    loadUuids();
  }, []);

  const handleAddUuid = async (e) => {
    e.preventDefault();
    const clean = newUuid.trim().toUpperCase();
    if (!clean) return;
    setUuidMsg('');
    const { error } = await supabase.from('beacon_uuids').upsert(
      {
        uuid: clean,
        label: newLabel.trim() || 'Custom Sticker Batch',
        is_active: true,
      },
      { onConflict: 'uuid' }
    );
    if (error) {
      setUuidMsg(error.message);
    } else {
      setNewUuid('');
      setNewLabel('');
      setUuidMsg('UUID added & synced to mobile app!');
      loadUuids();
    }
  };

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

      {/* Dynamic Authorized iBeacon UUIDs (Syncs automatically to iOS & Android apps) */}
      <div className="bg-surface border border-slate-800/80 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-black text-white">
            Authorized iBeacon UUIDs (Dynamic App Sync)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Add new supplier iBeacon UUIDs here so iOS &amp; Android apps detect new tag batches automatically without requiring an App Store update.
          </p>
        </div>

        <form onSubmit={handleAddUuid} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newUuid}
            onChange={(e) => setNewUuid(e.target.value)}
            placeholder="e.g. E2C56DB5-DFFB-48D2-B060-D0F5A71096E0"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-slate-500 outline-none focus:border-gold"
          />
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Batch label (optional)"
            className="sm:w-52 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-gold"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gold text-black font-black text-xs hover:brightness-105 transition"
          >
            + Add UUID
          </button>
        </form>

        {uuidMsg && (
          <p className="text-xs text-emerald-400 font-semibold">{uuidMsg}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {uuids.map((u) => (
            <div
              key={u.uuid}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{u.label}</p>
                <p className="text-[11px] font-mono text-cyan truncate">{u.uuid}</p>
              </div>
              <span className="ml-3 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {u.is_active === false ? 'INACTIVE' : 'ACTIVE'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
