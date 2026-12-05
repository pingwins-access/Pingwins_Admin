'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '../lib/supabase';

const NAV_ITEMS = [
  { href: '/admin', shortPath: '/', label: 'Platform Overview', icon: '📊' },
  { href: '/admin/users', shortPath: '/users', label: 'Users & NFC Tags', icon: '👥' },
  { href: '/admin/orders', shortPath: '/orders', label: 'Tag Orders & Shipping', icon: '📦' },
  { href: '/admin/certificates', shortPath: '/certificates', label: 'Digital Certificates', icon: '🛡️' },
  { href: '/admin/stickers', shortPath: '/stickers', label: 'Smart Tag Registry', icon: '🏷️' },
  { href: '/admin/galleries', shortPath: '/galleries', label: 'Connected Galleries', icon: '🏛️' },
  { href: '/admin/analytics', shortPath: '/analytics', label: 'Volume & Analytics', icon: '📈' },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadSessionProfile = async () => {
    setCheckingAuth(true);
    try {
      const { data } = await supabase.auth.getSession();
      const u = data?.session?.user || null;
      setUser(u);
      if (u?.id) {
        const { data: prof } = await supabase
          .from('users')
          .select('*')
          .eq('userid', u.id)
          .maybeSingle();
        setProfile(prof || null);
      } else {
        setProfile(null);
      }
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    loadSessionProfile();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadSessionProfile();
    });
    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (data?.user?.id) {
        const { data: prof, error: profError } = await supabase
          .from('users')
          .select('*')
          .eq('userid', data.user.id)
          .maybeSingle();
        if (profError) throw profError;
        if (!prof || prof.role !== 'Admin') {
          await supabase.auth.signOut();
          setUser(null);
          setProfile(null);
          throw new Error(
            'This account does not have PINGWINS Admin privileges.'
          );
        }
        setUser(data.user);
        setProfile(prof);
      }
      setPassword('');
    } catch (err) {
      setAuthError(
        err?.message || 'Invalid credentials or missing Admin access.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#070604] text-[#F5EFE6] flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <img
            src="/images/pingwins-emblem.png"
            alt="PINGWINS"
            className="w-16 h-16 rounded-2xl mx-auto border border-[#D4AF37]/30 shadow-lg shadow-[#D4AF37]/10 object-cover"
          />
          <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#D4AF37]/25 border-t-[#E6C76B] animate-spin" />
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
            PINGWINS Admin Portal
          </p>
          <p className="text-sm text-[#A89E8E]">Verifying admin credentials...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#070604] text-[#F5EFE6] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.14),transparent_55%)]" />
        <div className="w-full max-w-md bg-[#120F0A]/95 border border-[#D4AF37]/25 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src="/images/pingwins-emblem.png"
              alt="PINGWINS Emblem"
              className="w-20 h-20 rounded-2xl border border-[#D4AF37]/35 shadow-xl shadow-[#D4AF37]/15 object-cover mb-4"
            />
            <span className="text-[10px] font-black uppercase tracking-[0.28em] text-[#D4AF37] px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/25 mb-3">
              admin.pingwins.io
            </span>
            <h1 className="text-2xl font-black tracking-tight text-white">
              PINGWINS Admin Sign In
            </h1>
            <p className="text-xs text-[#A89E8E] mt-2 leading-relaxed">
              Authorized administrators only. Enter your PINGWINS admin credentials to manage users, NFC inventory, certificates, and order fulfillment.
            </p>
          </div>

          {authError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@pingwins.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#090806] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6D6456] outline-none transition"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#090806] border border-[#2C2417] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6D6456] outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] font-black text-sm tracking-wide transition shadow-lg shadow-[#D4AF37]/20 disabled:opacity-60"
            >
              {authLoading ? 'Signing In...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#262015] flex items-center justify-between text-xs">
            <a
              href="/"
              className="text-[#A89E8E] hover:text-[#E6C76B] transition font-medium"
            >
              ← Back to PINGWINS.io
            </a>
            <span className="text-[11px] text-[#6D6456]">Proof It&apos;s Yours</span>
          </div>
        </div>
      </div>
    );
  }

  if (profile?.role !== 'Admin') {
    return (
      <div className="min-h-screen bg-[#070604] text-[#F5EFE6] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[#120F0A] border border-rose-500/30 rounded-3xl p-8 text-center shadow-2xl">
          <img
            src="/images/pingwins-emblem.png"
            alt="PINGWINS"
            className="w-16 h-16 rounded-2xl mx-auto border border-[#D4AF37]/25 mb-4 object-cover"
          />
          <h2 className="text-xl font-black text-white">
            Admin Privileges Required
          </h2>
          <p className="text-xs text-[#A89E8E] mt-2 leading-relaxed">
            Signed in as{' '}
            <span className="text-white font-semibold">{user.email}</span>{' '}
            (role:{' '}
            <span className="text-amber-300 font-semibold">
              {profile?.role || 'User'}
            </span>
            ). Only{' '}
            <span className="text-[#E6C76B] font-semibold">Admin</span> accounts
            can access{' '}
            <span className="font-mono text-white">admin.pingwins.io</span>.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={handleSignOut}
              className="w-full py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold transition"
            >
              Sign Out & Switch Account
            </button>
            <a
              href="/"
              className="w-full py-3 rounded-xl bg-[#1A160E] hover:bg-[#241E13] border border-[#2C2417] text-[#E6C76B] text-xs font-semibold transition"
            >
              Return to Public Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  const resolvedName =
    profile?.display_name ||
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    user?.email ||
    'Administrator';

  const SidebarContent = () => (
    <>
      <div>
        <div className="flex items-center gap-3 mb-8">
          <img
            src="/images/pingwins-emblem.png"
            alt="PINGWINS"
            className="w-11 h-11 rounded-xl border border-[#D4AF37]/30 object-cover"
          />
          <div>
            <h1 className="text-lg font-black tracking-[0.18em] text-white">
              PINGWINS
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <p className="text-[10px] text-[#E6C76B] tracking-wider uppercase font-bold">
                Admin Portal
              </p>
            </div>
          </div>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname === item.shortPath;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-[#D4AF37]/15 text-[#E6C76B] border border-[#D4AF37]/30'
                    : 'text-[#A89E8E] hover:bg-[#1B160E] hover:text-white border border-transparent'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-6 border-t border-[#262015]">
        <div className="p-3.5 rounded-xl bg-[#16120B] border border-[#2C2417]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Admin Verified
          </p>
          <p className="text-xs font-bold text-white truncate mt-1">
            {resolvedName}
          </p>
          <p className="text-[11px] text-[#8E8475] truncate">{user.email}</p>
          <button
            onClick={handleSignOut}
            className="mt-3 w-full py-1.5 rounded-lg bg-[#211B11] hover:bg-[#2D2518] text-[11px] font-semibold text-[#E6C76B] transition"
          >
            Sign Out
          </button>
        </div>

        <a
          href="/"
          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#15120C] hover:bg-[#1E1910] border border-[#2A2318] text-[11px] font-semibold text-[#C6B89E] transition"
        >
          ← View Public Website
        </a>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#090806] text-[#F5EFE6] flex flex-col lg:flex-row">
      {/* Mobile / Tablet Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#100D08]/95 backdrop-blur-xl border-b border-[#262015] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/pingwins-emblem.png"
            alt="PINGWINS"
            className="w-9 h-9 rounded-lg border border-[#D4AF37]/30 object-cover"
          />
          <div>
            <p className="text-sm font-black tracking-[0.16em] text-white leading-none">
              PINGWINS
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#E6C76B] mt-0.5">
              Admin Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="px-3 py-2 rounded-xl bg-[#1A160E] border border-[#2C2417] text-xs font-bold text-[#E6C76B]"
        >
          {mobileMenuOpen ? 'Close ✕' : 'Menu ☰'}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-[#100D08] border-r border-[#262015] flex flex-col justify-between p-6 h-full overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 bg-[#100D08] border-r border-[#262015] flex-col justify-between p-6 shrink-0 sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.06),transparent_45%)]">
        {children}
      </main>
    </div>
  );
}
