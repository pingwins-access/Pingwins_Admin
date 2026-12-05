'use client';

import React, { useEffect, useState } from 'react';
import AdminEmptyState from '../../../components/AdminEmptyState';
import {
  fetchAdminDataset,
  formatMoney,
  formatShortDate,
  updateOrderFulfillment,
} from '../../../lib/adminData';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDataset();
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const saveUpdate = async (orderId, fields) => {
    setSavingId(orderId);
    setToast('');
    try {
      const updated = await updateOrderFulfillment(orderId, fields);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setToast(`Saved fulfillment for ${updated.order_number}`);
    } catch (e) {
      setToast(`Error: ${e?.message || 'Unable to update order'}`);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-white">
            Physical Tag Orders & Fulfillment
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Live order dispatch queue synced with Supabase `orders`
          </p>
        </div>
        <div className="flex items-center gap-3">
          {toast ? (
            <span className="text-xs text-emerald-400 font-semibold">
              {toast}
            </span>
          ) : null}
          <button
            onClick={loadOrders}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-[#120F0A] border border-[#262015] rounded-2xl p-6 shadow-xl overflow-x-auto">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <div className="w-7 h-7 rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
            <p className="text-xs text-[#9E9484]">
              Loading orders from Supabase...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <AdminEmptyState
            icon="📦"
            title="No sticker orders yet"
            description="When users or galleries order PINGWINS smart sticker packs from the mobile app, orders appear here for tracking and fulfillment."
            actionLabel="Refresh Orders"
            onAction={loadOrders}
          />
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Order ID</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Customer / Gallery</th>
                <th className="pb-3 pr-4">Shipping Address</th>
                <th className="pb-3 pr-4">Total</th>
                <th className="pb-3 pr-4">Tracking Number</th>
                <th className="pb-3">Shipping Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {orders.map((ord) => {
                const address = [
                  ord.shipping_address_line1,
                  ord.shipping_city,
                  ord.shipping_state,
                  ord.shipping_postal_code,
                ]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <tr key={ord.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 pr-4 font-mono font-bold text-cyan">
                      {ord.order_number || ord.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-4 pr-4 text-slate-400">
                      {formatShortDate(ord.created_at)}
                    </td>
                    <td className="py-4 pr-4 text-slate-300">
                      <p className="font-bold">{ord.customer_name}</p>
                      <p className="text-[10px] text-slate-500">
                        {ord.customer_email}
                      </p>
                    </td>
                    <td className="py-4 pr-4 text-slate-400 max-w-xs">
                      {address}
                    </td>
                    <td className="py-4 pr-4 font-bold text-white">
                      {formatMoney(ord.total_cents)}
                    </td>
                    <td className="py-4 pr-4">
                      <input
                        type="text"
                        defaultValue={ord.tracking_number || ''}
                        placeholder="Enter Tracking #"
                        disabled={savingId === ord.id}
                        onBlur={(e) => {
                          const next = e.target.value.trim();
                          if (next !== (ord.tracking_number || '')) {
                            saveUpdate(ord.id, {
                              tracking_number: next,
                              shipping_status: next
                                ? 'shipped'
                                : ord.shipping_status,
                            });
                          }
                        }}
                        className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1 text-[11px] text-amber-300 font-mono w-40 focus:outline-none focus:border-amber-400"
                      />
                    </td>
                    <td className="py-4">
                      <select
                        value={ord.shipping_status || 'unfulfilled'}
                        disabled={savingId === ord.id}
                        onChange={(e) =>
                          saveUpdate(ord.id, {
                            shipping_status: e.target.value,
                          })
                        }
                        className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1 text-[10px] font-bold text-white uppercase focus:outline-none"
                      >
                        <option value="unfulfilled">Unfulfilled</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
