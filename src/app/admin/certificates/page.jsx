'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import {
  fetchAdminDataset,
  formatMoney,
  formatShortDate,
} from '../../../lib/adminData';

export default function CertificatesPage() {
  const [search, setSearch] = useState('');
  const [selectedGallery, setSelectedGallery] = useState('ALL');
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDataset()
      .then((d) => setSales(d.sales || []))
      .finally(() => setLoading(false));
  }, []);

  const certificates = sales.map((s) => ({
    id: s.certificate_number || s.id || 'CERT-PENDING',
    tagId: s.sticker_uid || s.sticker_id || 'UNASSIGNED',
    title: s.artwork_title || 'Untitled Artwork',
    artist: s.artist_name || 'Verified Artist',
    registeredBy: s.registered_by || 'Direct Registry',
    collector: s.collector_name || 'Private Collector',
    collectorEmail: s.collector_email || '',
    date: formatShortDate(s.created_at),
    price: formatMoney(s.artwork_price_cents),
  }));

  const galleryOptions = Array.from(
    new Set(certificates.map((c) => c.registeredBy).filter(Boolean))
  );

  const filtered = certificates.filter((c) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      String(c.id).toLowerCase().includes(q) ||
      String(c.title).toLowerCase().includes(q) ||
      String(c.artist).toLowerCase().includes(q) ||
      String(c.tagId).toLowerCase().includes(q) ||
      String(c.collector).toLowerCase().includes(q);
    const matchesGallery =
      selectedGallery === 'ALL' || c.registeredBy === selectedGallery;
    return matchesSearch && matchesGallery;
  });

  const exportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(filtered, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      'pingwins-provenance-certificates.json'
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Digital Certificates Registry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Searchable permanent ownership proofs with locked original gallery attribution
          </p>
        </div>
        <button
          onClick={exportJSON}
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-400/20"
        >
          Export Certificates JSON
        </button>
      </div>

      <div className="bg-[#161B26] border border-slate-800 rounded-2xl p-6 mb-6">
        <div className="flex flex-wrap gap-4">
          <input
            type="text"
            placeholder="Search by Certificate No (e.g. CERT-...), PINGWINS ID, Title, or Artist..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[240px] bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
          <select
            value={selectedGallery}
            onChange={(e) => setSelectedGallery(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Galleries</option>
            {galleryOptions.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-6 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">
              Loading certificates from Supabase...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <AdminEmptyState
            icon="🛡️"
            title={
              certificates.length === 0
                ? 'No digital certificates yet'
                : 'No certificates match your filters'
            }
            description={
              certificates.length === 0
                ? 'Certificates issued from artwork checkouts and provenance transfers will appear here.'
                : 'Try clearing your search query or switching the gallery filter.'
            }
            actionLabel={
              search || selectedGallery !== 'ALL' ? 'Clear Filters' : undefined
            }
            onAction={
              search || selectedGallery !== 'ALL'
                ? () => {
                    setSearch('');
                    setSelectedGallery('ALL');
                  }
                : undefined
            }
          />
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Certificate Number</th>
                <th className="pb-3 pr-4">PINGWINS Tag ID</th>
                <th className="pb-3 pr-4">Artwork Title</th>
                <th className="pb-3 pr-4">Artist</th>
                <th className="pb-3 pr-4">Registering Gallery</th>
                <th className="pb-3 pr-4">Collector</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Issued Date</th>
                <th className="pb-3">Live Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((cert) => (
                <tr key={cert.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-4 pr-4 font-mono font-bold text-cyan">
                    {cert.id}
                  </td>
                  <td className="py-4 pr-4 font-mono text-[10px] text-slate-400">
                    {cert.tagId}
                  </td>
                  <td className="py-4 pr-4 font-semibold text-white">
                    {cert.title}
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{cert.artist}</td>
                  <td className="py-4 pr-4 text-amber-300 font-bold">
                    {cert.registeredBy}
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{cert.collector}</td>
                  <td className="py-4 pr-4 font-bold text-white">
                    {cert.price}
                  </td>
                  <td className="py-4 pr-4 text-slate-400">{cert.date}</td>
                  <td className="py-4">
                    <a
                      href={`https://pingwins.io/verify?id=${encodeURIComponent(cert.tagId)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-cyan/10 hover:bg-cyan/20 text-cyan border border-cyan/30 text-[10px] font-bold transition"
                    >
                      View Live ↗
                    </a>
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
