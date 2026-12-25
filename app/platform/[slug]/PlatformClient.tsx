"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Zap,
  Layers,
  Copy,
  Users,
  Calculator,
  Sliders,
  BookOpen,
} from "lucide-react";
import LandingNavbar from "@/components/LandingNavbar";
import {
  PLATFORM_PAGES,
  type PlatformPageMeta,
} from "@/lib/platformData";

export default function PlatformClient({ meta }: { meta: PlatformPageMeta }) {
  const related = PLATFORM_PAGES.filter(
    (item) => item.category === meta.category && item.slug !== meta.slug
  ).slice(0, 4);

  return (
    <div className="min-h-screen bg-[var(--ad-page-deep)] text-[var(--ad-text)]">
      <LandingNavbar />

      <main className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 space-y-6">
        {/* Breadcrumb + Hero */}
        <div className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ad-muted)]">
              <Link
                href="/"
                className="hover:text-[var(--ad-text)] inline-flex items-center gap-1"
              >
                <ArrowLeft size={13} /> Home
              </Link>
              <span>/</span>
              <span>{meta.category}</span>
              <span>/</span>
              <span className="text-cyan-600 dark:text-cyan-300 font-semibold">
                {meta.title}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-bold text-cyan-600 dark:text-cyan-300">
              <Sparkles size={13} /> {meta.badge}
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-[var(--ad-text)]">
              {meta.title}
            </h1>

            <p className="text-sm md:text-base text-[var(--ad-muted)] leading-relaxed">
              {meta.subtitle}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold shadow-[0_0_20px_rgba(34,211,238,0.3)] transition"
              >
                Start on Admerce <ArrowRight size={15} />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--ad-hover)] hover:bg-[var(--ad-border)] border border-[var(--ad-border-strong)] text-xs font-bold text-[var(--ad-text)] transition"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {meta.highlights.map((item) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-5 flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={17} />
              </div>
              <p className="text-xs font-bold text-[var(--ad-text)] leading-snug pt-2">
                {item}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Category-Specific Overview Panel */}
        <div className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 md:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[var(--ad-text)]">
            How this fits into the Admerce Brokerage
          </h2>

          {meta.category === "Trade" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--ad-muted)]">
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Zap size={18} className="text-cyan-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Unified Wallet Balance
                </p>
                Every trade checks your live wallet balance, deducts the 0.5% fee, and posts the trade + fee rows to your ledgers.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Sliders size={18} className="text-indigo-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Configurable Leverage
                </p>
                Adjust exposure up to 25x with duration presets and instant execution confirmation.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <TrendingUp size={18} className="text-emerald-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Full Audit Trail
                </p>
                Inspect every trade, fee, and demo PnL inside Trading History and Transactions.
              </div>
            </div>
          )}

          {meta.category === "Copy Trading" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--ad-muted)]">
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Copy size={18} className="text-indigo-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Proportional Mirroring
                </p>
                Your allocated capital mirrors the expert&apos;s positions automatically while staying inside your Admerce account.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <ShieldCheck size={18} className="text-emerald-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Risk Controls
                </p>
                Compare Low, Medium, and High risk experts with drawdown stats before allocating.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Users size={18} className="text-cyan-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Pause / Resume / Stop
                </p>
                Control active positions anytime from the Copy Experts dashboard.
              </div>
            </div>
          )}

          {meta.category === "Yield Vaults" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--ad-muted)]">
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Layers size={18} className="text-cyan-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Managed Strategies
                </p>
                Choose from 6 vaults including USDT Stable Pool, BTC Yield Vault, ETH Growth, and SOL High-Yield.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Calculator size={18} className="text-violet-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Transparent Projections
                </p>
                Preview monthly and yearly yield estimates before committing capital.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <TrendingUp size={18} className="text-emerald-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  One-Click Yield Claims
                </p>
                Claimable payouts credit directly to your wallet balance and sync to Funds Log + Transactions.
              </div>
            </div>
          )}

          {meta.category === "Brokerage" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--ad-muted)]">
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <ShieldCheck size={18} className="text-purple-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Tiered Compliance
                </p>
                Tier 0 through Tier 3 KYC unlocks higher daily withdrawal caps and fiat channels.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Layers size={18} className="text-cyan-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Option B Dual Ledger
                </p>
                Funds Log tracks wallet In/Out cashflow; Transactions tracks every financial event with reference IDs and fees.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Users size={18} className="text-amber-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  3-Level Referrals
                </p>
                Earn 10% / 5% / 2% commissions credited automatically to your wallet balance.
              </div>
            </div>
          )}

          {meta.category === "Learn & Support" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--ad-muted)]">
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <Sliders size={18} className="text-cyan-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Personalized Onboarding
                </p>
                Select your risk profile and investment goal so Admerce tailors the experience.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <BookOpen size={18} className="text-emerald-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Clear Guides
                </p>
                Learn how leverage, copy drawdowns, subscription APY, and KYC tiers work.
              </div>
              <div className="p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <ShieldCheck size={18} className="text-purple-500 mb-2" />
                <p className="font-bold text-[var(--ad-text)] mb-1">
                  Support Anytime
                </p>
                Access FAQs, help docs, and community discussions directly from the top nav.
              </div>
            </div>
          )}
        </div>

        {/* Related in Category */}
        {related.length > 0 && (
          <div className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ad-muted)]">
              More in {meta.category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/platform/${item.slug}`}
                  className="p-4 rounded-2xl bg-[var(--ad-hover)] hover:bg-[var(--ad-border)] border border-[var(--ad-border)] transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[var(--ad-text)]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[var(--ad-muted)] mt-1 line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-cyan-600 dark:text-cyan-300 inline-flex items-center gap-1">
                    Open <ArrowRight size={11} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}