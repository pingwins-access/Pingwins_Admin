'use client';

import React from 'react';

export default function AdminEmptyState({
  icon = '✦',
  title = 'No records found',
  description = 'Data will appear here automatically once activity is recorded in Supabase.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-[#2F2719] bg-[#0D0A06]/70">
      <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-xl text-[#E6C76B] mb-4">
        {icon}
      </div>
      <h4 className="text-sm sm:text-base font-bold text-white">{title}</h4>
      <p className="text-xs text-[#9E9484] mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 rounded-xl bg-[#1A160E] hover:bg-[#251F14] border border-[#352B1B] text-xs font-bold text-[#E6C76B] transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}


