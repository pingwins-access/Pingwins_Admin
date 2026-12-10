'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { submitContactInquiry } from '../lib/adminData';

const CAPABILITIES = [
  {
    badge: '01 · LOCATION TRACKING',
    title: 'Real-Time Location Tracking',
    description:
      'Maintain continuous visibility over high-value items, shipments, and everyday essentials wherever they move.',
  },
  {
    badge: '02 · PROXIMITY DETECTION',
    title: 'Bluetooth & NFC Proximity Detection',
    description:
      'Locate nearby tagged assets in seconds and interact effortlessly with a simple smartphone tap across multiple hardware form factors.',
  },
  {
    badge: '03 · OWNERSHIP VERIFICATION',
    title: 'Instant Ownership Verification',
    description:
      'Deliver trusted, tamper-evident proof of authenticity and ownership for personal items, fine art, and enterprise assets.',
  },
  {
    badge: '04 · ASSET LIFECYCLE',
    title: 'End-to-End Lifecycle Management',
    description:
      'Track, protect, and manage physical assets seamlessly from initial issuance through transfers, custody changes, and ongoing use.',
  },
];

const MARKET_SOLUTIONS = [
  {
    badge: 'CONSUMERS',
    title: 'Personal Belongings & Consumer Tracking',
    body: 'Protect and locate everyday valuables, travel gear, electronics, and personal essentials with discreet connected hardware.',
  },
  {
    badge: 'PROVENANCE',
    title: 'Art, Collectibles & Ownership Verification',
    body: 'Establish trusted digital proof of ownership and authenticity for galleries, creators, and collectors.',
  },
  {
    badge: 'ENTERPRISE',
    title: 'Logistics & Supply Chain Visibility',
    body: 'Monitor shipments, inventory, and high-value transit assets across warehouses, carriers, and distribution networks.',
  },
  {
    badge: 'ACCESS',
    title: 'Membership & Access Management',
    body: 'Power physical-to-digital credentials, VIP memberships, and secure verification experiences across venues and communities.',
  },
];

const PLATFORM_LAYERS = [
  {
    tag: 'CONNECTED HARDWARE · MULTI-FORM FACTOR',
    title: 'Bluetooth & NFC Smart Hardware',
    detail:
      'Adaptable connected tags and form factors engineered to integrate cleanly onto personal items, collectibles, packaging, and credentials.',
  },
  {
    tag: 'SOFTWARE ECOSYSTEM · MOBILE & WEB',
    title: 'Built for Consumers and Businesses',
    detail:
      'Intuitive mobile and web experiences that make locating, verifying, and managing physical assets effortless at any scale.',
  },
  {
    tag: 'TRUST & VERIFICATION',
    title: 'Credible, Instant Proof Anywhere',
    detail:
      'Give customers, partners, and teams immediate confidence with verifiable digital records tied directly to physical items.',
  },
];

const PREVIEW_SCREENS = [
  {
    id: 'dashboard',
    label: 'Mobile Dashboard',
    image: '/images/app-dashboard.png',
    caption: 'Connected asset overview, proximity detection & instant verification',
  },
  {
    id: 'lookup',
    label: 'Certificate Verification',
    image: '/images/public-certificate.png',
    caption: 'Public verification lookup & digital proof of ownership',
  },
  {
    id: 'auth',
    label: 'Vault Sign-In',
    image: '/images/app-auth.png',
    caption: 'Unified access for individual consumers and business partners',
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
              Capabilities
            </a>
            <a href="#solutions" className="hover:text-[#E6C76B] transition">
              Solutions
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
              href="/verify"
              className="px-3.5 py-2 rounded-xl bg-[#15120B] hover:bg-[#1E1910] border border-[#2F2719] text-xs font-bold text-[#E6C76B] transition"
            >
              Verify Asset
            </Link>
            <a
              href="#contact"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] hover:brightness-105 text-[#141008] text-xs font-black tracking-wide transition shadow-lg shadow-[#D4AF37]/20"
            >
              Get in Touch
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
                Capabilities
              </a>
              <a
                href="#solutions"
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-[#14100A] border border-[#262015]"
              >
                Solutions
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
                href="/verify"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-[#15120B] border border-[#2F2719] text-xs font-bold text-[#E6C76B]"
              >
                Verify Asset
              </Link>
              <a
                href="#contact"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-gradient-to-r from-[#E6C76B] to-[#C89B2B] text-[#141008] text-xs font-black"
              >
                Get in Touch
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
              Connected Hardware &amp; Software Ecosystem
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
              Locate, verify, protect and manage{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F0D788] to-[#C59528]">
                what matters.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#B8AE9E] leading-relaxed max-w-2xl">
              PINGWINS bridges the physical and digital worlds, empowering individuals and businesses to locate, verify, protect and manage what matters through Bluetooth and NFC-enabled hardware across multiple form factors.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {[
                'Location Tracking',
                'Proximity Detection',
                'Ownership Verification',
                'Asset Lifecycle Tracking',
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
                Partner With Us
              </a>
              <Link
                href="/verify"
                className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl bg-[#120F0A] hover:bg-[#1B160F] border border-[#2D2518] text-[#F5EFE6] font-bold text-sm transition"
              >
                Verify an Asset
              </Link>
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
                      PINGWINS Technology
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Bluetooth + NFC Smart Hardware
                    </p>
                    <p className="text-[11px] text-[#9A9081]">
                      Multiple form factors · Consumer &amp; Business
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white leading-tight">
                    Connected hardware supported by a unified software ecosystem.
                  </h2>
                  <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
                    Designed for both everyday consumers and enterprise teams to track locations, detect proximity, and verify ownership in real time.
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
              Built for visibility, authenticity, and complete asset control.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
              Our Bluetooth and NFC-enabled technology adapts across form factors to deliver reliable tracking and verification in any environment.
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

        {/* Solutions Across Industries */}
        <section
          id="solutions"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]"
        >
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
              INDUSTRY SOLUTIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3 leading-tight">
              One connected platform across diverse markets.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-3">
              From personal essentials to global enterprise operations, PINGWINS enables trusted physical-to-digital experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MARKET_SOLUTIONS.map((item) => (
              <div
                key={item.title}
                className="bg-[#110E09] border border-[#282116] hover:border-[#D4AF37]/40 rounded-2xl p-7 transition"
              >
                <span className="inline-block text-[10px] font-black uppercase tracking-[0.18em] text-[#E6C76B] px-2.5 py-1 rounded-md bg-[#D4AF37]/10 border border-[#D4AF37]/20 mb-4">
                  {item.badge}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-[#A89E8E] mt-2 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Overview */}
        <section
          id="platform"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-t border-[#1E1911]"
        >
          <div className="bg-[#110E09] border border-[#2A2216] rounded-3xl p-7 sm:p-10">
            <div className="max-w-2xl mb-8">
              <span className="text-[11px] font-black uppercase tracking-[0.24em] text-[#D4AF37]">
                PLATFORM OVERVIEW
              </span>
              <h2 className="text-3xl font-black text-white mt-3 leading-tight">
                Connected hardware meets effortless software.
              </h2>
              <p className="text-sm text-[#A89E8E] mt-3 leading-relaxed">
                Every physical item gains a trusted digital presence — giving individuals peace of mind and businesses operational clarity.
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

        {/* Pre-Contact CTA Banner */}
        <section className="max-w-6xl mx-auto px-6 py-10">
          <div className="bg-gradient-to-r from-[#17120A] via-[#120F09] to-[#19130A] border border-[#D4AF37]/30 rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <span className="text-[10px] font-black uppercase tracking-[0.24em] text-[#E6C76B]">
                ENTERPRISE &amp; PARTNERSHIPS
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-2 leading-tight">
                Bring connected tracking and verification to your organization.
              </h2>
              <p className="text-sm text-[#A89E8E] mt-2.5 leading-relaxed">
                Connect with our team to explore custom hardware form factors, enterprise deployments, and strategic partnerships.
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
                href="/verify"
                className="px-5 py-3 rounded-xl bg-[#0D0B07] hover:bg-[#19150E] border border-[#342A1B] text-[#E6C76B] font-bold text-xs transition"
              >
                Verify Asset →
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
              Start a conversation with PINGWINS.
            </h2>
            <p className="text-sm text-[#A89E8E] mt-2.5 leading-relaxed">
              Interested in our connected hardware, enterprise solutions, or partnership opportunities? Reach out to our team below.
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
                      placeholder="alex@company.com"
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
                    Company or Organization (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Acme Logistics / Studio / Partner"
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
                    placeholder="Tell us about your tracking, verification, or partnership goals..."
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
                  Connected Bluetooth &amp; NFC hardware and software built for individuals and businesses to locate, verify, protect, and manage what matters.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['Bluetooth + NFC', 'Multiple Form Factors', 'Consumer & Business'].map(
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
                © {new Date().getFullYear()} PINGWINS. Connected hardware &amp; asset intelligence.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold text-[#9E9484]">
            <a href="#features" className="hover:text-[#E6C76B] transition">
              Capabilities
            </a>
            <a href="#solutions" className="hover:text-[#E6C76B] transition">
              Solutions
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
          </div>
        </div>
      </footer>
    </div>
  );
}
