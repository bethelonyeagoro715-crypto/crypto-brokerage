"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Zap,
  Copy,
  Layers,
  Globe,
  Lock,
  CheckCircle2,
  ChevronDown,
  BarChart3,
  Users,
  Activity,
  ArrowUpRight,
  RefreshCw,
  Sliders,
  Radio,
} from "lucide-react";
import LandingNavbar from "@/components/LandingNavbar";

interface HeroAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  color: string;
  history: number[];
}

const INITIAL_HERO_ASSETS: HeroAsset[] = [
  {
    symbol: "BTC/USD",
    name: "Bitcoin",
    price: 84652.0,
    change: 1.56,
    color: "#22d3ee",
    history: [81200, 81900, 82400, 82100, 83200, 83900, 84652],
  },
  {
    symbol: "ETH/USD",
    name: "Ethereum",
    price: 1601.68,
    change: 2.31,
    color: "#818cf8",
    history: [1520, 1545, 1538, 1562, 1578, 1590, 1601.68],
  },
  {
    symbol: "SOL/USD",
    name: "Solana",
    price: 134.16,
    change: 7.47,
    color: "#34d399",
    history: [118, 121, 125, 123, 128, 131, 134.16],
  },
  {
    symbol: "XAU/USD",
    name: "Gold Spot",
    price: 2648.4,
    change: 0.64,
    color: "#f59e0b",
    history: [2610, 2618, 2615, 2630, 2636, 2642, 2648.4],
  },
];

const RISK_PROFILES = [
  {
    id: "conservative",
    label: "Conservative",
    apy: 8.2,
    copyWeight: 20,
    yieldWeight: 65,
    spotWeight: 15,
    drawdown: "4.2%",
    desc: "USDT Stable Pool + BTC Grid preservation",
    color: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "balanced",
    label: "Balanced",
    apy: 12.8,
    copyWeight: 40,
    yieldWeight: 45,
    spotWeight: 15,
    drawdown: "9.6%",
    desc: "Blended BTC Yield Vault + verified Copy Experts",
    color: "text-cyan-600 dark:text-cyan-400",
  },
  {
    id: "growth",
    label: "Aggressive",
    apy: 19.4,
    copyWeight: 55,
    yieldWeight: 30,
    spotWeight: 15,
    drawdown: "17.8%",
    desc: "High-conviction Copy Experts + SOL High-Yield",
    color: "text-rose-600 dark:text-rose-400",
  },
];

const FEATURES = [
  {
    title: "Quick Trade & Perpetuals",
    desc: "Execute Crypto, Forex, Commodities, and Indices with up to 25x leverage, instant mark-price telemetry, and sub-second order routing.",
    icon: Zap,
    accent: "text-cyan-600 dark:text-cyan-400",
    badge: "25x Leverage",
    href: "/dashboard",
  },
  {
    title: "Verified Copy Experts",
    desc: "Mirror vetted macro, quant, and scalping traders automatically. Pause, resume, or stop copying at any moment.",
    icon: Copy,
    accent: "text-indigo-600 dark:text-indigo-400",
    badge: "Auto-Mirror",
    href: "/copy-experts",
  },
  {
    title: "Yield Subscriptions",
    desc: "Allocate idle capital into real-time accrual vaults. Claim payouts directly to your wallet balance with full ledger transparency.",
    icon: Layers,
    accent: "text-emerald-600 dark:text-emerald-400",
    badge: "Up to 18.4% APY",
    href: "/subscriptions",
  },
  {
    title: "Dual-Ledger Accounting",
    desc: "Separate wallet Funds Log (In/Out with running balance) from a complete Transactions audit trail covering trades, fees, and referrals.",
    icon: BarChart3,
    accent: "text-purple-600 dark:text-purple-400",
    badge: "Option B Ledger",
    href: "/transactions",
  },
  {
    title: "Tiered KYC & Security",
    desc: "Multi-step identity verification, 2FA withdrawal protection, session management, and encrypted document custody.",
    icon: ShieldCheck,
    accent: "text-amber-600 dark:text-amber-400",
    badge: "Tier 0 – 3",
    href: "/kyc",
  },
  {
    title: "Multi-Tier Referrals",
    desc: "Earn 10% / 5% / 2% recurring commissions across three referral levels with instant credit to your wallet balance.",
    icon: Users,
    accent: "text-cyan-600 dark:text-cyan-300",
    badge: "3-Level Network",
    href: "/referrals",
  },
];

const FAQS = [
  {
    q: "How does Admerce keep my funds and history transparent?",
    a: "Admerce separates your wallet cashflow (Funds Log) from your full audit trail (Transactions). Every deposit, withdrawal, subscription, yield claim, copy allocation, and trade fee updates your running balance in real time.",
  },
  {
    q: "What is the difference between Yield Subscriptions and Copy Experts?",
    a: "Yield Subscriptions allocate capital to managed strategies like BTC Yield Vault or USDT Stable Pool with fixed APY targets and claimable payouts. Copy Experts automatically mirror another trader's positions with configurable allocation and risk controls.",
  },
  {
    q: "How do KYC tiers affect withdrawals?",
    a: "Tier 0 starts unverified ($0/day). Completing Tier 1 unlocks $5,000/day, Tier 2 unlocks $50,000/day with fiat channels, and Tier 3 unlocks institutional limits.",
  },
  {
    q: "Can I customize my risk profile later?",
    a: "Yes. Your initial onboarding selection personalizes your dashboard, and you can adjust preferences, connected wallets, and notifications from Settings at any time.",
  },
];

function buildSvgPath(values: number[], width = 300, height = 96): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  return values
    .map((v, i) => {
      const x = Number((i * stepX).toFixed(1));
      const y = Number(
        (height - 10 - ((v - min) / range) * (height - 20)).toFixed(1)
      );
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export default function LandingPage() {
  const [heroAssets, setHeroAssets] = useState<HeroAsset[]>(
    INITIAL_HERO_ASSETS
  );
  const [activeSymbol, setActiveSymbol] = useState("BTC/USD");
  const [livePulse, setLivePulse] = useState(true);
  const [leverage, setLeverage] = useState(5);
  const [riskId, setRiskId] = useState("balanced");
  const [simAmount, setSimAmount] = useState(5000);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!livePulse) return;
    const timer = setInterval(() => {
      setHeroAssets((prev) =>
        prev.map((a) => {
          const delta = (Math.random() - 0.47) * 0.003;
          const nextPrice = Number(
            (a.price * (1 + delta)).toFixed(a.price < 5 ? 4 : 2)
          );
          const nextChange = Number((a.change + delta * 100).toFixed(2));
          const nextHistory = [...a.history.slice(-11), nextPrice];
          return {
            ...a,
            price: nextPrice,
            change: nextChange,
            history: nextHistory,
          };
        })
      );
    }, 2200);
    return () => clearInterval(timer);
  }, [livePulse]);

  const activeAsset =
    heroAssets.find((a) => a.symbol === activeSymbol) || heroAssets[0];

  const activeRisk =
    RISK_PROFILES.find((r) => r.id === riskId) || RISK_PROFILES[1];

  const projectedYearly = useMemo(
    () => Number(((simAmount * activeRisk.apy) / 100).toFixed(2)),
    [simAmount, activeRisk.apy]
  );

  const projectedMonthly = useMemo(
    () => Number((projectedYearly / 12).toFixed(2)),
    [projectedYearly]
  );

  const areaPath = useMemo(
    () => buildSvgPath(activeAsset.history),
    [activeAsset.history]
  );

  return (
    <div className="min-h-screen bg-[var(--ad-page-deep)] text-[var(--ad-text)] overflow-x-hidden relative">
      {/* Background Grid + Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--ad-grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--ad-grid)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] bg-cyan-500/12 rounded-full blur-[130px]" />
        <div className="absolute top-[38%] -left-32 w-[460px] h-[460px] bg-violet-600/10 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[520px] h-[520px] bg-blue-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Top Mega-Menu Navbar */}
      <LandingNavbar />

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-20 md:pt-20 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-semibold text-cyan-600 dark:text-cyan-300"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Institutional Execution · Retail Simplicity
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[var(--ad-text)] leading-[1.08]"
            >
              One Brokerage for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-500 dark:from-cyan-400 dark:via-sky-300 dark:to-indigo-400">
                Spot, Copy Trading & Yield
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-[var(--ad-muted)] leading-relaxed max-w-xl"
            >
              Trade multi-asset markets with up to 25x leverage, mirror verified
              experts automatically, and compound idle capital in real-time
              yield vaults—all inside one unified, auditable ledger.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Link
                href="/signup"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-sm shadow-[0_0_30px_rgba(34,211,238,0.35)] transition-all"
              >
                Create Account <ArrowRight size={17} />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--ad-hover)] hover:bg-[var(--ad-border)] border border-[var(--ad-border-strong)] text-sm font-bold text-[var(--ad-text)] transition"
              >
                Launch Dashboard{" "}
                <ArrowUpRight size={16} className="text-cyan-500" />
              </Link>
            </motion.div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--ad-border)] max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-[var(--ad-text)]">
                  $4.8B+
                </p>
                <p className="text-xs text-[var(--ad-muted)] mt-0.5">
                  30d Volume Telemetry
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[var(--ad-text)]">
                  18.4%
                </p>
                <p className="text-xs text-[var(--ad-muted)] mt-0.5">
                  Max Vault APY
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[var(--ad-text)]">
                  &lt;15ms
                </p>
                <p className="text-xs text-[var(--ad-muted)] mt-0.5">
                  Order Routing
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Terminal Preview */}
          <motion.div
            id="terminal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              delay: 0.12,
              type: "spring",
              stiffness: 220,
              damping: 26,
            }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-5 md:p-6 shadow-2xl backdrop-blur-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--ad-border)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-xs font-mono text-[var(--ad-muted)]">
                    ADMERCE://TERMINAL
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLivePulse((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-600 dark:text-emerald-400"
                >
                  <Radio
                    size={12}
                    className={livePulse ? "animate-pulse" : ""}
                  />
                  {livePulse ? "LIVE FEED" : "PAUSED"}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 mt-4">
                {heroAssets.map((asset) => {
                  const active = asset.symbol === activeSymbol;
                  return (
                    <button
                      key={asset.symbol}
                      type="button"
                      onClick={() => setActiveSymbol(asset.symbol)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? "bg-cyan-500/15 border-cyan-400/40"
                          : "bg-[var(--ad-hover)] border-[var(--ad-border)] hover:border-[var(--ad-border-strong)]"
                      }`}
                    >
                      <p className="text-[11px] font-bold text-[var(--ad-text)] truncate">
                        {asset.symbol}
                      </p>
                      <p
                        className={`text-[10px] font-semibold mt-0.5 ${
                          asset.change >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {asset.change >= 0 ? "+" : ""}
                        {asset.change.toFixed(2)}%
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 p-4 rounded-2xl bg-[var(--ad-input)] border border-[var(--ad-border)]">
                <div className="flex items-end justify-between gap-4 mb-3">
                  <div>
                    <p className="text-xs text-[var(--ad-muted)]">
                      {activeAsset.name} · {activeAsset.symbol}
                    </p>
                    <p className="text-3xl font-extrabold text-[var(--ad-text)] font-mono tracking-tight mt-0.5">
                      $
                      {activeAsset.price.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      activeAsset.change >= 0
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {activeAsset.change >= 0 ? "▲ +" : "▼ "}
                    {activeAsset.change.toFixed(2)}%
                  </span>
                </div>

                <div className="h-28 w-full">
                  <svg
                    viewBox="0 0 300 96"
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={activeAsset.color}
                          stopOpacity="0.35"
                        />
                        <stop
                          offset="100%"
                          stopColor={activeAsset.color}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d={`${areaPath} L 300 96 L 0 96 Z`}
                      fill="url(#heroArea)"
                    />
                    <path
                      d={areaPath}
                      fill="none"
                      stroke={activeAsset.color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-4 rounded-2xl bg-[var(--ad-hover)] border border-[var(--ad-border)]">
                <div className="sm:col-span-5">
                  <p className="text-[11px] text-[var(--ad-muted)] mb-1">
                    Quick Leverage
                  </p>
                  <div className="flex items-center gap-2">
                    <Sliders size={14} className="text-cyan-500" />
                    <input
                      type="range"
                      min={1}
                      max={25}
                      value={leverage}
                      onChange={(e) => setLeverage(Number(e.target.value))}
                      className="ad-slider"
                    />
                    <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-300 w-9 text-right">
                      {leverage}x
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-7 flex items-center gap-2 justify-end">
                  <Link
                    href="/dashboard"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold text-center transition"
                  >
                    BUY {activeAsset.symbol.split("/")[0]}
                  </Link>
                  <Link
                    href="/dashboard"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-extrabold text-center transition"
                  >
                    SELL
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Ticker Strip */}
        <section className="border-y border-[var(--ad-border)] bg-[var(--ad-card)] py-4">
          <div className="ad-marquee">
            <div className="ad-marquee-track">
              {[
                ...heroAssets,
                ...heroAssets,
                ...heroAssets,
                ...heroAssets,
              ].map((a, i) => (
                <div
                  key={`${a.symbol}-${i}`}
                  className="flex items-center gap-4 px-4 py-2 rounded-xl bg-[var(--ad-hover)] border border-[var(--ad-border)] min-w-[185px]"
                >
                  <span className="text-xs font-bold text-[var(--ad-text)]">
                    {a.symbol}
                  </span>
                  <span className="text-xs font-mono text-[var(--ad-text-soft)]">
                    $
                    {a.price.toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      a.change >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {a.change >= 0 ? "+" : ""}
                    {a.change.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28"
        >
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              Built for serious execution
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[var(--ad-text)] tracking-tight mt-2">
              Everything you need in one unified brokerage architecture
            </h2>
            <p className="text-sm md:text-base text-[var(--ad-muted)] mt-3">
              The best of institutional telemetry and modern retail UX—without
              juggling five disconnected platforms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] hover:border-cyan-400/30 p-6 transition-all flex flex-col justify-between gap-5 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[var(--ad-hover)] border border-[var(--ad-border)] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon size={21} className={feat.accent} />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[var(--ad-hover)] border border-[var(--ad-border)] text-[var(--ad-text-soft)]">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ad-text)] mt-5">
                      {feat.title}
                    </h3>
                    <p className="text-xs md:text-sm text-[var(--ad-muted)] mt-2 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <Link
                    href={feat.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition"
                  >
                    Open Screen <ArrowRight size={13} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Simulator */}
        <section
          id="simulator"
          className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20"
        >
          <div className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 md:p-10 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Personalized Onboarding Preview
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-[var(--ad-text)] mt-1">
                  Simulate your Admerce Risk & Yield Blend
                </h2>
                <p className="text-sm text-[var(--ad-muted)] mt-2 max-w-2xl">
                  Choose a risk profile and allocation amount to preview how
                  Admerce combines Yield Subscriptions, Copy Experts, and Spot
                  crypto.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--ad-hover)] border border-[var(--ad-border)] text-xs text-[var(--ad-text-soft)]">
                <RefreshCw size={13} className="text-cyan-500" />
                Matches Onboarding Profile
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {RISK_PROFILES.map((p) => {
                    const active = p.id === riskId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setRiskId(p.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          active
                            ? "bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                            : "bg-[var(--ad-input)] border-[var(--ad-border)] hover:border-[var(--ad-border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-bold ${p.color}`}>
                            {p.label}
                          </span>
                          <span className="text-xs font-mono font-bold text-[var(--ad-text)]">
                            {p.apy}%
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ad-muted)] mt-1.5 leading-relaxed">
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-[var(--ad-text-soft)]">
                      Simulated Capital Allocation (USD)
                    </label>
                    <span className="text-base font-extrabold text-cyan-600 dark:text-cyan-300 font-mono">
                      ${simAmount.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={50000}
                    step={500}
                    value={simAmount}
                    onChange={(e) => setSimAmount(Number(e.target.value))}
                    className="ad-slider"
                  />
                  <div className="flex justify-between text-[11px] text-[var(--ad-muted-dim)] mt-1">
                    <span>$500</span>
                    <span>$25,000</span>
                    <span>$50,000</span>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    {
                      label: "Yield Subscriptions",
                      pct: activeRisk.yieldWeight,
                      color: "bg-emerald-500",
                    },
                    {
                      label: "Copy Experts Allocation",
                      pct: activeRisk.copyWeight,
                      color: "bg-cyan-500",
                    },
                    {
                      label: "Spot / Quick Trade Reserve",
                      pct: activeRisk.spotWeight,
                      color: "bg-violet-500",
                    },
                  ].map((bar) => (
                    <div key={bar.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[var(--ad-text-soft)]">
                          {bar.label}
                        </span>
                        <span className="font-mono font-bold text-[var(--ad-text)]">
                          {bar.pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[var(--ad-border)] rounded-full overflow-hidden">
                        <motion.div
                          animate={{ width: `${bar.pct}%` }}
                          transition={{ duration: 0.35 }}
                          className={`h-full rounded-full ${bar.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-[var(--ad-input)] border border-[var(--ad-border)] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[var(--ad-muted)]">
                    Projected Blended APY
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold border bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/20">
                    {activeRisk.label}
                  </span>
                </div>

                <div>
                  <p className="text-4xl font-black text-[var(--ad-text)] font-mono">
                    {activeRisk.apy}%
                  </p>
                  <p className="text-xs text-[var(--ad-muted)] mt-1">
                    Max historical drawdown:{" "}
                    <span className="text-[var(--ad-text)] font-semibold">
                      {activeRisk.drawdown}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-[var(--ad-card-solid)] border border-[var(--ad-border)]">
                    <p className="text-[11px] text-[var(--ad-muted)]">
                      Est. Monthly Yield
                    </p>
                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                      +${projectedMonthly.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[var(--ad-card-solid)] border border-[var(--ad-border)]">
                    <p className="text-[11px] text-[var(--ad-muted)]">
                      Est. Yearly Yield
                    </p>
                    <p className="text-lg font-bold text-cyan-600 dark:text-cyan-300 mt-1 font-mono">
                      +${projectedYearly.toLocaleString()}
                    </p>
                  </div>
                </div>

                <Link
                  href="/subscriptions/new"
                  className="block w-full py-3.5 rounded-2xl text-center text-sm font-extrabold text-black bg-cyan-400 hover:bg-cyan-300 transition shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                >
                  Start with {activeRisk.label} Profile
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section
          id="security"
          className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Institutional Custody & Compliance
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[var(--ad-text)] tracking-tight">
                Engineered to protect every deposit, trade, and withdrawal
              </h2>
              <p className="text-sm md:text-base text-[var(--ad-muted)] leading-relaxed">
                From Tiered KYC verification to 2FA-authenticated withdrawals
                and dual-ledger auditing, Admerce gives you complete visibility
                and control over your capital.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  "Tier 0–3 KYC Limits",
                  "256-bit AES Encryption",
                  "2FA Withdrawal Guard",
                  "Dual-Ledger Audit Trail",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--ad-hover)] border border-[var(--ad-border)] text-xs font-semibold text-[var(--ad-text-soft)]"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-emerald-500 shrink-0"
                    />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Lock,
                  title: "Cold Vault Architecture",
                  desc: "Majority of client assets held in multi-signature cold custody with real-time hot-wallet liquidity routing.",
                },
                {
                  icon: ShieldCheck,
                  title: "Tiered Identity Verification",
                  desc: "Progressive KYC unlocks higher daily withdrawal limits from $5,000 to institutional unlimited tiers.",
                },
                {
                  icon: Globe,
                  title: "Multi-Asset Coverage",
                  desc: "Crypto pairs, Forex majors, Gold & Oil commodities, and Global indices accessible from a single balance.",
                },
                {
                  icon: Activity,
                  title: "Real-Time Risk Telemetry",
                  desc: "Track PnL, fees, copy allocations, and subscription earnings with live sync across every screen.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 hover:border-[var(--ad-border-strong)] transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-4">
                      <Icon size={19} />
                    </div>
                    <h3 className="text-base font-bold text-[var(--ad-text)]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[var(--ad-muted)] mt-2 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="max-w-4xl mx-auto px-4 md:px-8 py-16 md:py-24"
        >
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl font-extrabold text-[var(--ad-text)] mt-2">
              Everything about Admerce
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[var(--ad-card)] border border-[var(--ad-border)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm md:text-base font-bold text-[var(--ad-text)]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[var(--ad-muted)] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-4 text-xs md:text-sm text-[var(--ad-muted)] leading-relaxed border-t border-[var(--ad-border)] pt-3"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
          <div className="rounded-3xl bg-gradient-to-r from-cyan-500/15 via-blue-600/15 to-violet-600/15 border border-cyan-400/25 p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.2),transparent_60%)] pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl md:text-4xl font-black text-[var(--ad-text)] tracking-tight">
                Ready to trade, copy, and earn on Admerce?
              </h2>
              <p className="text-sm md:text-base text-[var(--ad-text-soft)]">
                Launch the dashboard, complete your personalized risk setup, and
                start building your portfolio in minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-sm shadow-[0_0_25px_rgba(34,211,238,0.4)] transition"
                >
                  Create Free Account <ArrowRight size={16} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[var(--ad-card-solid)] hover:bg-[var(--ad-hover)] border border-[var(--ad-border-strong)] text-sm font-bold text-[var(--ad-text)] transition"
                >
                  Sign In to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--ad-border)] bg-[var(--ad-card-solid)] py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Sparkles size={16} className="text-cyan-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--ad-text)]">Admerce</p>
              <p className="text-[11px] text-[var(--ad-muted)]">
                Institutional Crypto Brokerage
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--ad-muted)]">
            <Link href="/dashboard" className="hover:text-[var(--ad-text)] transition">
              Dashboard
            </Link>
            <Link href="/markets" className="hover:text-[var(--ad-text)] transition">
              Markets
            </Link>
            <Link href="/copy-experts" className="hover:text-[var(--ad-text)] transition">
              Copy Experts
            </Link>
            <Link href="/subscriptions" className="hover:text-[var(--ad-text)] transition">
              Subscriptions
            </Link>
            <Link href="/kyc" className="hover:text-[var(--ad-text)] transition">
              KYC
            </Link>
            <Link href="/settings" className="hover:text-[var(--ad-text)] transition">
              Settings
            </Link>
          </div>

          <p className="text-[11px] text-[var(--ad-muted)]">
            © {new Date().getFullYear()} Admerce. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}