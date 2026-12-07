'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { submitContactInquiry } from '../lib/adminData';

const CAPABILITIES = [
  {
    badge: '01 · BLE PROXIMITY',
    title: 'Live Beacon Sticker Scanning',
    description:
      'Continuous RSSI distance ranging detects nearby registered PINGWINS tags across studios, private vaults, exhibitions, and fulfillment rooms.',
  },
  {
    badge: '02 · NFC CRYPTOGRAPHY',
    title: 'Instant NFC Authenticity Tap',
    description:
      'Hold any smartphone over a sealed PINGWINS smart tag to resolve its cryptographic serial and verify provenance without friction.',
  },
  {
    badge: '03 · PROVENANCE',
    title: 'Asset Registration & Transfers',
    description:
      'Bind original artworks, editions, or luxury goods to an immutable Supabase ownership record with seamless collector-to-collector transfers.',
  },
  {
    badge: '04 · ADMIN PORTAL',
    title: 'Tracking, Payouts & Operations',
    description:
      'Centralized governance on admin.pingwins.io for hardware NFC binding, US/global order fulfillment, gallery revenue splits, and analytics.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Discover Nearby Smart Stickers',
    body: 'Launch PINGWINS on iOS or Android to scan live BLE telemetry, inspect tag signal strength, and distinguish registered assets from unassigned hardware.',
  },
  {
    step: '02',
    title: 'Verify Ownership via NFC or ID',
    body: 'Tap the security seal with NFC or enter any public Sticker ID to surface verified artwork titles, creator signatures, sale dates, and provenance chains.',
  },
  {
    step: '03',
    title: 'Register, Certify & Track Fulfillment',
    body: 'Complete gallery POS checkouts with automatic digital ownership certificates, automated 0.25% gallery bonus routing, and tracked hardware dispatch.',
  },
];

const PLATFORM_LAYERS = [
  {
    tag: 'MOBILE APPS · iOS & ANDROID',
    title: 'Unified Collector & Gallery Companion',
    detail:
      'Purpose-built Swift and React Native mobile apps give collectors, artists, and gallery staff effortless BLE/NFC scanning, vault storage, and POS sales.',
  },
  {
    tag: 'DIGITAL CERTIFICATES · SUPABASE',
    title: 'Tamper-Evident Ownership Records',
    detail:
      'Every registered sale issues a verifiable certificate backed by authenticated ledger entries, artwork pricing history, and buyer confirmation.',
  },
  {
    tag: 'ADMIN SUBDOMAIN · admin.pingwins.io',
    title: 'Isolated Executive Operations Console',
    detail:
      'Protected behind mandatory Admin credential verification on admin.pingwins.io so fleet managers can bind NFC IDs, ship orders, and monitor volume.',
  },
];

const ARCHITECTURE_PILLARS = [
  {
    eyebrow: 'PROVEN IN THE FIELD',
    title: 'Real hardware meets real software',
    detail:
      'Built directly around physical BLE + NFC stickers paired with native scanning dialogs, encrypted Supabase authentication, and instant public verification.',
  },
  {
    eyebrow: 'CROSS-PLATFORM BY DESIGN',
    title: 'One ecosystem across mobile and web',
    detail:
      'Collectors scan on iPhone and Android while galleries review provenance and operators manage hardware fulfillment strictly from the web portal.',
  },
  {
    eyebrow: 'READY TO SCALE',
    title: 'Built for artists, studios, and flagship galleries',
    detail:
      'Whether verifying a single edition print or managing thousands of tagged pieces, PINGWINS keeps every record synchronized and auditable.',
  },
];

const PREVIEW_SCREENS = [
  {
    id: 'dashboard',
    label: 'Mobile Dashboard',
    image: '/images/app-dashboard.png',
    caption: 'Live BLE proximity radar, quick NFC verification & registered asset vault',
  },
  {
    id: 'lookup',
    label: 'Certificate Verification',
    image: '/images/public-certificate.png',
    caption: 'Public Sticker ID lookup & verified digital ownership provenance card',
  },
  {
    id: 'auth',
    label: 'Vault Sign-In',
    image: '/images/app-auth.png',
    caption: 'Hardware-synced collector, gallery & creator authentication flow',
  },
];

export default function PublicLandingPage() {
  const [activeScreen, setActiveScreen] = useState(PREVIEW_SCREENS[0]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitNotice('');
    setSubmitError('');
    try {
      await submitContactInquiry(formState);
      setSubmitNotice(
        'Thank you — your PINGWINS inquiry has been received. Our team will reach out shortly.'
      );
      setFormState({ name: '', email: '', company: '', message: '' });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070604] text-[#F5EFE6] relative overflow-x-hidden">
      {/* Subtle warm radial ambient background */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />

      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#241E14]/90 bg-[#070604]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 py-3 flex items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-3 group shrink-0">
            <img
              src="/images/pingwins-emblem.png"
              alt="PINGWINS"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#D4AF37]/35 object-cover shadow-md shadow-[#D4AF37]/15 group-hover:border-[#E6C76B] transition"
            />
            <div>
              <span className="text-sm font-black tracking-[0.22em] text-white block leading-none">
                PINGWINS
              </span>
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#C8A64B] uppercase block mt-1">
                Proof It&apos;s Yours
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#BDB3A2]">
            <a href="#features" className="hover:text-[#E6C76B] transition">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#E6C76B] transition">
              Workflow
            </a>
            <a href="#platform" className="hover:text-[#E6C76B] transition">
              Platform
            </a>
            <Link href="/verify" className="hover:text-[#E6C76B] transition">
              Verify
            </Link>
            <a href="#contact" className="hover:text-[#E6C76B] transition">
              Contact
            </a>
          </nav>

          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/admin"
              className="px-3.5 py-2 rounded-xl bg-[#15120B] hover:bg-[#1E1910] border border-[#2F2719] text-xs font-bold text-[#E6C76B] transition"
            >
              Admin Portal
            </Link>
            <a
              href="#contact"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] text-xs font-black tracking-wide transition shadow-lg shadow-[#D4AF37]/20"
            >
              Request Access
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden px-3 py-2 rounded-xl bg-[#15120B] border border-[#2F2719] text-xs font-bold text-[#E6C76B]"
          >
            {mobileNavOpen ? '✕' : '☰'}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#241E14] bg-[#0B0906] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#D6CBB8]">
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#14100A] border border-[#262015]"
              >
                Features
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#14100A] border border-[#262015]"
              >
                Workflow
              </a>
              <a
                href="#platform"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#14100A] border border-[#262015]"
              >
                Platform
              </a>
              <a
                href="#contact"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#14100A] border border-[#262015]"
              >
                Contact
              </a>
            </div>
            <div className="flex gap-2 pt-1">
              <Link
                href="/admin"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-[#15120B] border border-[#2F2719] text-xs font-bold text-[#E6C76B]"
              >
                Admin Portal
              </Link>
              <a
                href="#contact"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] text-[#141008] text-xs font-black"
              >
                Request Access
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#15110A] border border-[#D4AF37]/30 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#E6C76B] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E6C76B]" />
              Physical Provenance & Smart Tag Platform
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
              Scan stickers. Verify ownership. Track real-world assets{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F0D788] to-[#C59528]">
                with confidence.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#B8AE9E] leading-relaxed max-w-2xl">
              PINGWINS connects tactile BLE + NFC smart stickers with tamper-evident digital certificates so collectors, studios, and galleries always have cryptographic proof of authenticity.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {[
                'BLE Proximity Ranging',
                'NFC Ownership Tap',
                'Verified Provenance Ledger',
              ].map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 rounded-full bg-[#110E09] border border-[#292217] text-[11px] font-semibold text-[#D6CBB8]"
                >
                  {pill}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <a
                href="#contact"
                className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] font-black text-sm transition shadow-xl shadow-[#D4AF37]/20"
              >
                Request Access
              </a>
              <a
                href="#workflow"
                className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl bg-[#120F0A] hover:bg-[#1B160F] border border-[#2D2518] text-[#F5EFE6] font-bold text-sm transition"
              >
                See How It Works
              </a>
            </div>
          </div>

          {/* Centered Hero Showcase Card */}
          <div className="mt-14 bg-gradient-to-b from-[#15110B] to-[#0D0B07] border border-[#2C2417] rounded-3xl p-6 sm:p-10 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-3 p-3 rounded-2xl bg-[#100D08] border border-[#2A2216]">
                  <img
                    src="/images/pingwins-emblem.png"
                    alt="PINGWINS Gold Penguin Emblem"
                    className="w-16 h-16 rounded-xl border border-[#D4AF37]/30 object-cover"
                  />
                  <div>
                    <p className="text-xs font-black tracking-[0.2em] text-[#E6C76B] uppercase">
                      PINGWINS Seal
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Encrypted NFC + BLE Beacon
                    </p>
                    <p className="text-[11px] text-[#9A9081]">
                      Real-time hardware verification
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white leading-tight">
                    Designed for instant verification in studios, galleries, and private vaults.
                  </h2>
                  <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
                    Inspect live nearby beacons, tap NFC tags to retrieve digital certificates, and manage fleet operations directly from the web portal.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PREVIEW_SCREENS.map((screen) => {
                    const active = activeScreen.id === screen.id;
                    return (
                      <button
                        key={screen.id}
                        type="button"
                        onClick={() => setActiveScreen(screen)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                          active
                            ? 'bg-[#D4AF37] text-[#141008]'
                            : 'bg-[#16120B] text-[#B8AE9E] border border-[#2C2417] hover:text-white'
                        }`}
                      >
                        {screen.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center">
                <div className="w-full max-w-[300px] bg-[#060504] rounded-[36px] p-2.5 border-2 border-[#D4AF37]/35 shadow-[0_25px_80px_rgba(212,175,55,0.16)]">
                  <div className="rounded-[28px] overflow-hidden bg-black aspect-[9/19]">
                    <img
                      src={activeScreen.image}
                      alt={activeScreen.label}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#A89E8E] text-center mt-4 max-w-sm">
                  {activeScreen.caption}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities 2x2 Grid */}
        <section
          id="features"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]"
        >
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
              CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3 leading-tight">
              A product story built around discovery, ownership, and ongoing asset visibility.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
              Every smart sticker becomes a living digital twin that moves securely with your artwork or collectible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CAPABILITIES.map((item) => (
              <div
                key={item.title}
                className="bg-[#110E09] border border-[#282116] hover:border-[#D4AF37]/40 rounded-2xl p-7 transition"
              >
                <span className="inline-block text-[10px] font-black uppercase tracking-[0.18em] text-[#E6C76B] px-2.5 py-1 rounded-md bg-[#D4AF37]/10 border border-[#D4AF37]/20 mb-4">
                  {item.badge}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-[#A89E8E] mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section
          id="workflow"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]"
        >
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
              WORKFLOW
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3 leading-tight">
              The site explains the real app workflow in a way users, partners, and buyers understand immediately.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-3">
              Three intuitive steps connect each physical seal to trusted digital ownership.
            </p>
          </div>

          <div className="space-y-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-[#110E09] border border-[#282116] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E6C76B] to-[#C89B2B] text-[#141008] font-black text-sm flex items-center justify-center shrink-0 shadow-md shadow-[#D4AF37]/20">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-[#A89E8E] mt-1 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Depth */}
        <section
          id="platform"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]"
        >
          <div className="bg-[#110E09] border border-[#2A2216] rounded-3xl p-7 sm:p-10">
            <div className="max-w-2xl mb-8">
              <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
                PLATFORM DEPTH
              </span>
              <h2 className="text-3xl font-black text-white mt-3 leading-tight">
                More than a scan screen. More than a single sticker record.
              </h2>
              <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
                From gallery point-of-sale checkout and automated 0.25% bonus routing to hardware dispatch tracking, every surface shares one verified source of truth.
              </p>
            </div>

            <div className="space-y-4">
              {PLATFORM_LAYERS.map((layer) => (
                <div
                  key={layer.title}
                  className="bg-[#0B0906] border border-[#231D13] rounded-2xl p-5"
                >
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                    {layer.tag}
                  </p>
                  <h3 className="text-base font-bold text-white mt-1">
                    {layer.title}
                  </h3>
                  <p className="text-sm text-[#A89E8E] mt-1.5 leading-relaxed">
                    {layer.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture & Scale */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]">
          <div className="max-w-2xl mb-10">
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
              ARCHITECTURE
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3 leading-tight">
              A product story that can grow with the platform.
            </h2>
          </div>

          <div className="space-y-4">
            {ARCHITECTURE_PILLARS.map((p) => (
              <div
                key={p.title}
                className="bg-[#110E09] border border-[#282116] rounded-2xl p-6"
              >
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                  {p.eyebrow}
                </p>
                <h3 className="text-base font-bold text-white mt-1.5">
                  {p.title}
                </h3>
                <p className="text-sm text-[#A89E8E] mt-1.5 leading-relaxed">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pre-Contact CTA Banner */}
        <section className="max-w-6xl mx-auto px-6 py-10">
          <div className="bg-gradient-to-r from-[#17120A] via-[#120F09] to-[#19130A] border border-[#D4AF37]/30 rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.24em] text-[#E6C76B]">
                TRUSTED INFRASTRUCTURE
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-2 leading-tight">
                Built for trusted ownership and modern asset visibility.
              </h2>
              <p className="text-sm text-[#A89E8E] mt-2.5 leading-relaxed">
                Equip galleries, independent artists, and high-value collections with smart stickers backed by an enterprise operations console.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="#contact"
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] text-[#141008] font-black text-xs tracking-wide transition shadow-lg shadow-[#D4AF37]/20"
              >
                Get in Touch
              </a>
              <Link
                href="/admin"
                className="px-5 py-3 rounded-xl bg-[#0D0B07] hover:bg-[#19150E] border border-[#342A1B] text-[#E6C76B] font-bold text-xs transition"
              >
                Admin Login →
              </Link>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20 border-t border-[#1E1911]"
        >
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
              CONTACT
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3">
              Start the conversation with PINGWINS.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-2.5 leading-relaxed">
              Interested in equipping your gallery, onboarding artists, or provisioning BLE + NFC sticker kits? Send us a message directly below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-[#110E09] border border-[#282116] rounded-3xl p-6 sm:p-8">
            {submitNotice && (
              <div className="mb-5 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-300">
                {submitNotice}
              </div>
            )}
            {submitError && (
              <div className="mb-5 p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-300">
                {submitError}
              </div>
            )}

            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, name: e.target.value }))
                    }
                    className="w-full bg-[#080705] border border-[#2A2216] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6A6154] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@gallery.com"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, email: e.target.value }))
                    }
                    className="w-full bg-[#080705] border border-[#2A2216] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6A6154] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                  Gallery, Studio, or Organization (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Morgan Fine Art Editions"
                  value={formState.company}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, company: e.target.value }))
                  }
                  className="w-full bg-[#080705] border border-[#2A2216] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6A6154] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#C6B89E] block mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell us about your asset verification needs or hardware sticker order..."
                  value={formState.message}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, message: e.target.value }))
                  }
                  className="w-full bg-[#080705] border border-[#2A2216] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-white placeholder-[#6A6154] outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] font-black text-xs tracking-wide transition shadow-lg shadow-[#D4AF37]/20 disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
            </div>

            <div className="lg:col-span-5 bg-gradient-to-b from-[#16120B] to-[#0D0A06] border border-[#D4AF37]/25 rounded-3xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.16),transparent_62%)]" />
              <div className="relative z-10 flex flex-col items-center">
                <img
                  src="/images/pingwins-emblem.png"
                  alt="PINGWINS Official Emblem"
                  className="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl border border-[#D4AF37]/40 shadow-[0_20px_60px_rgba(212,175,55,0.22)] object-cover mb-6"
                />
                <span className="text-base font-black tracking-[0.26em] text-white uppercase">
                  PINGWINS
                </span>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#E6C76B] uppercase mt-1.5">
                  Proof It&apos;s Yours
                </p>
                <p className="text-xs text-[#A89E8E] mt-4 max-w-xs leading-relaxed">
                  Verified smart tags, mobile provenance certificates, and real-time asset custody built for artists, collectors, and galleries.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['BLE + NFC Tags', 'iOS & Android', 'Admin Portal'].map(
                    (badge) => (
                      <span
                        key={badge}
                        className="px-3 py-1 rounded-full bg-[#110E09] border border-[#2C2417] text-[10px] font-bold text-[#D6CBB8]"
                      >
                        {badge}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E1911] bg-[#060504] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/pingwins-emblem.png"
              alt="PINGWINS"
              className="w-9 h-9 rounded-lg border border-[#D4AF37]/25 object-cover"
            />
            <div>
              <p className="text-sm font-black text-white tracking-wider">
                Proof It&apos;s Yours.
              </p>
              <p className="text-xs text-[#7D7466]">
                © {new Date().getFullYear()} PINGWINS. Real-world asset & provenance verification.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold text-[#9E9484]">
            <a href="#features" className="hover:text-[#E6C76B] transition">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#E6C76B] transition">
              Workflow
            </a>
            <a href="#platform" className="hover:text-[#E6C76B] transition">
              Platform
            </a>
            <Link href="/verify" className="hover:text-[#E6C76B] transition">
              Verify Asset
            </Link>
            <a href="#contact" className="hover:text-[#E6C76B] transition">
              Contact
            </a>
            <Link href="/admin" className="text-[#E6C76B] hover:underline">
              admin.pingwins.io
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
