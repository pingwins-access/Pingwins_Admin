'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import {
  fetchAdminDataset,
  formatShortDate,
  updateUserHardware,
} from '../../../lib/adminData';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState(null);
  const [nfcIdInput, setNfcIdInput] = useState('');
  const [stickerCountInput, setStickerCountInput] = useState('0');
  const [roleInput, setRoleInput] = useState('User');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDataset();
      setUsers(data.users || []);
      setStickers(data.stickers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEditor = (u) => {
    setSelectedUser(u);
    setNfcIdInput(u.nfc_id || '');
    setStickerCountInput(String(u.sticker_count ?? 0));
    setRoleInput(u.role || 'User');
    setSaveFeedback('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSaving(true);
    setSaveFeedback('');
    try {
      const updated = await updateUserHardware(selectedUser.userid, {
        nfc_id: nfcIdInput,
        sticker_count: stickerCountInput,
        role: roleInput,
      });
      setUsers((prev) =>
        prev.map((row) => (row.userid === updated.userid ? updated : row))
      );
      setSelectedUser(updated);
      setSaveFeedback('Saved hardware & account changes to Supabase.');
    } catch (err) {
      setSaveFeedback(`Error: ${err?.message || 'Failed to update user.'}`);
    } finally {
      setSaving(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || (u.role || 'User') === roleFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (u.firstName || '').toLowerCase().includes(q) ||
      (u.lastName || '').toLowerCase().includes(q) ||
      (u.display_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.nfc_id || '').toLowerCase().includes(q) ||
      (u.business_name || '').toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const adminCount = users.filter((u) => u.role === 'Admin').length;
  const businessCount = users.filter((u) => u.role === 'Business').length;
  const nfcAssignedCount = users.filter((u) => Boolean(u.nfc_id)).length;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Users & NFC Hardware Assignment
          </h2>
          <p className="text-xs text-[#A89E8E] mt-1">
            Manage PINGWINS accounts, assign hardware NFC IDs, adjust sticker allowances, and set Admin or Business roles
          </p>
        </div>

        <button
          onClick={load}
          className="px-4 py-2 rounded-xl bg-[#1A160E] hover:bg-[#241E13] text-[#E6C76B] font-semibold text-xs border border-[#2C2417] transition"
        >
          Refresh Directory
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
        <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8475]">
            Total Registered Users
          </p>
          <p className="text-2xl font-black text-white mt-2">{users.length}</p>
        </div>
        <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8475]">
            Galleries & Business Accounts
          </p>
          <p className="text-2xl font-black text-[#E6C76B] mt-2">{businessCount}</p>
        </div>
        <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8475]">
            NFC Hardware Bound ({adminCount} Admin)
          </p>
          <p className="text-2xl font-black text-emerald-400 mt-2">
            {nfcAssignedCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <input
          type="text"
          placeholder="Search name, email, business, or NFC ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-[#120F0A] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#6D6456] outline-none w-full sm:w-96"
        />

        <div className="flex gap-2">
          {['ALL', 'User', 'Business', 'Admin'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                roleFilter === role
                  ? 'bg-[#D4AF37] text-[#141008]'
                  : 'bg-[#120F0A] text-[#A89E8E] border border-[#262015] hover:text-white'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] font-bold text-[#8E8475] uppercase tracking-wider border-b border-[#262015] bg-[#16120B]">
                <th className="py-3.5 px-5">User / Gallery</th>
                <th className="py-3.5 px-5">Role</th>
                <th className="py-3.5 px-5">NFC Hardware ID</th>
                <th className="py-3.5 px-5">Registered / Allowed</th>
                <th className="py-3.5 px-5">Joined</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#221C12] text-sm">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
                      <span className="text-xs text-[#9E9484]">
                        Loading users from Supabase...
                      </span>
                    </div>
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6">
                    <AdminEmptyState
                      icon="👥"
                      title={
                        users.length === 0
                          ? 'No user accounts found'
                          : 'No users match your filter'
                      }
                      description={
                        users.length === 0
                          ? 'Registered collectors, gallery partners, and admins will appear here.'
                          : 'Clear the search box or switch the role filter to view all users.'
                      }
                      actionLabel={
                        search || roleFilter !== 'ALL'
                          ? 'Reset Filters'
                          : 'Refresh Directory'
                      }
                      onAction={
                        search || roleFilter !== 'ALL'
                          ? () => {
                              setSearch('');
                              setRoleFilter('ALL');
                            }
                          : load
                      }
                    />
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((u) => {
                  const fullName =
                    u.display_name ||
                    [u.firstName, u.lastName].filter(Boolean).join(' ') ||
                    u.username ||
                    'User';
                  const role = u.role || 'User';
                  const userEmailLower = (u.email || '').toLowerCase();
                  const userStickers = stickers.filter((s) => {
                    const p = s.payload || {};
                    if (u.userid && p.user_id === u.userid) return true;
                    if (userEmailLower && String(p.user_email || '').toLowerCase() === userEmailLower) return true;
                    return false;
                  });
                  const allowedCount = Math.max(u.sticker_count ?? 0, userStickers.length);
                  return (
                    <tr
                      key={u.userid}
                      className="hover:bg-[#19140D] transition"
                    >
                      <td className="py-4 px-5">
                        <p className="font-bold text-white">{fullName}</p>
                        <p className="text-xs text-[#8E8475]">{u.email}</p>
                        {u.business_name && (
                          <p className="text-[11px] text-[#E6C76B] mt-0.5">
                            {u.business_name}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                            role === 'Admin'
                              ? 'bg-[#D4AF37]/20 text-[#E6C76B] border border-[#D4AF37]/30'
                              : role === 'Business'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {role}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-[#C6B89E]">
                        {u.nfc_id ||
                          userStickers.find((s) => s.payload?.nfc_id)?.payload?.nfc_id ||
                          'Unassigned'}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-bold text-white">
                          {userStickers.length} registered{' '}
                          <span className="text-xs font-normal text-[#8E8475]">
                            / {allowedCount} allowed
                          </span>
                        </p>
                        {userStickers.length > 0 && (
                          <p className="text-[11px] text-[#E6C76B] mt-0.5 truncate max-w-[200px]">
                            {userStickers
                              .map((s) => s.payload?.item_name || s.uid || 'Tag')
                              .join(', ')}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#8E8475]">
                        {formatShortDate(u.created_at)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => openEditor(u)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-[#E6C76B] text-xs font-bold border border-[#D4AF37]/30 transition"
                        >
                          Edit NFC & Role
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="bg-[#120F0A] border border-[#D4AF37]/30 rounded-3xl max-w-md w-full p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-white">
              Edit User Hardware & Access
            </h3>
            <p className="text-xs text-[#8E8475] mt-1 mb-5">
              {selectedUser.email}
            </p>

            {saveFeedback && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-semibold ${
                  saveFeedback.startsWith('Error')
                    ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
                    : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                }`}
              >
                {saveFeedback}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                  NFC Hardware ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. NFC-04992A1F"
                  value={nfcIdInput}
                  onChange={(e) => setNfcIdInput(e.target.value)}
                  className="w-full bg-[#090806] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                  Sticker Count Allocation
                </label>
                <input
                  type="number"
                  min={0}
                  value={stickerCountInput}
                  onChange={(e) => setStickerCountInput(e.target.value)}
                  className="w-full bg-[#090806] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                  Account Role
                </label>
                <select
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  className="w-full bg-[#090806] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                >
                  <option value="User">User</option>
                  <option value="Business">Business / Gallery</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1A160E] text-[#A89E8E] font-bold text-xs border border-[#2C2417]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] text-[#141008] font-black text-xs disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
