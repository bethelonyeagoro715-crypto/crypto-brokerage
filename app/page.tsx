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
  Wallet,
  Activity,
  ArrowUpRight,
  RefreshCw,
  Star,
  Check,
  Menu,
  X,
  Radio,
  Sliders,
} from "lucide-react";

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
    color: "text-emerald-400",
    bar: "from-emerald-500 to-teal-400",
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
    color: "text-cyan-400",
    bar: "from-cyan-400 to-blue-500",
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
    color: "text-rose-400",
    bar: "from-rose-500 to-amber-500",
  },
];

const FEATURES = [
  {
    title: "Quick Trade & Perpetuals",
    desc: "Execute Crypto, Forex, Commodities, and Indices with up to 25x leverage, instant mark-price telemetry, and sub-second order routing.",
    icon: Zap,
    accent: "text-cyan-400",
    badge: "25x Leverage",
  },
  {
    title: "Verified Copy Experts",
    desc: "Mirror vetted macro, quant, and scalping traders automatically. Pause, resume, or stop copying at any moment.",
    icon: Copy,
    accent: "text-indigo-400",
    badge: "Auto-Mirror",
  },
  {
    title: "Yield Subscriptions",
    desc: "Allocate idle capital into real-time accrual vaults. Claim payouts directly to your wallet balance with full ledger transparency.",
    icon: Layers,
    accent: "text-emerald-400",
    badge: "Up to 18.4% APY",
  },
  {
    title: "Dual-Ledger Accounting",
    desc: "Separate wallet Funds Log (In/Out with running balance) from a complete Transactions audit trail covering trades, fees, and referrals.",
    icon: BarChart3,
    accent: "text-purple-400",
    badge: "Option B Ledger",
  },
  {
    title: "Tiered KYC & Security",
    desc: "Multi-step identity verification, 2FA withdrawal protection, session management, and encrypted document custody.",
    icon: ShieldCheck,
    accent: "text-amber-400",
    badge: "Tier 0 – 3",
  },
  {
    title: "Multi-Tier Referrals",
    desc: "Earn 10% / 5% / 2% recurring commissions across three referral levels with instant credit to your wallet balance.",
    icon: Users,
    accent: "text-cyan-300",
    badge: "3-Level Network",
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
      const y = Number((height - 10 - ((v - min) / range) * (height - 20)).toFixed(1));
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export default function LandingPage() {
  const [mobileNav, setMobileNav] = useState(false);
  const [heroAssets, setHeroAssets] = useState<HeroAsset[]>(INITIAL_HERO_ASSETS);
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
          const nextPrice = Number((a.price * (1 + delta)).toFixed(a.price < 5 ? 4 : 2));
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
    <div className="min-h-screen bg-[#070a10] text-slate-100 overflow-x-hidden relative">
      {/* Background Grid + Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] bg-cyan-500/12 rounded-full blur-[130px]" />
        <div className="absolute top-[38%] -left-32 w-[460px] h-[460px] bg-violet-600/10 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[520px] h-[520px] bg-blue-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#070a10]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.25)]">
              <Sparkles size={18} className="text-cyan-400" />
            </div>
            <div className="leading-tight">
              <span className="text-base font-extrabold tracking-tight text-white">
                Admerce
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-widest text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                Brokerage
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#terminal" className="hover:text-white transition">
              Terminal
            </a>
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <a href="#simulator" className="hover:text-white transition">
              Yield & Risk
            </a>
            <a href="#security" className="hover:text-white transition">
              Security
            </a>
            <a href="#faq" className="hover:text-white transition">
              FAQ
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition"
            >
              Launch App <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileNav((v) => !v)}
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileNav ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileNav && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-white/5 bg-[#0a0d14] px-4 py-4 space-y-3"
            >
              <a
                href="#terminal"
                onClick={() => setMobileNav(false)}
                className="block py-2 text-sm text-slate-300"
              >
                Terminal
              </a>
              <a
                href="#features"
                onClick={() => setMobileNav(false)}
                className="block py-2 text-sm text-slate-300"
              >
                Features
              </a>
              <a
                href="#simulator"
                onClick={() => setMobileNav(false)}
                className="block py-2 text-sm text-slate-300"
              >
                Yield & Risk
              </a>
              <a
                href="#security"
                onClick={() => setMobileNav(false)}
                className="block py-2 text-sm text-slate-300"
              >
                Security
              </a>
              <a
                href="#faq"
                onClick={() => setMobileNav(false)}
                className="block py-2 text-sm text-slate-300"
              >
                FAQ
              </a>
              <div className="pt-2 flex flex-col gap-2.5">
                <Link
                  href="/dashboard"
                  className="w-full py-3 rounded-xl text-center text-sm font-bold text-black bg-cyan-400"
                >
                  Launch Dashboard
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-20 md:pt-20 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-semibold text-cyan-300"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Institutional Execution · Retail Simplicity
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]"
            >
              One Brokerage for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400">
                Spot, Copy Trading & Yield
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl"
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
                href="/dashboard"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-sm shadow-[0_0_30px_rgba(34,211,238,0.35)] transition-all"
              >
                Launch Dashboard <ArrowRight size={17} />
              </Link>
              <Link
                href="/markets"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold text-white transition"
              >
                Explore Markets <ArrowUpRight size={16} className="text-cyan-400" />
              </Link>
            </motion.div>

            {/* Trust Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white">$4.8B+</p>
                <p className="text-xs text-slate-400 mt-0.5">30d Volume Telemetry</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">18.4%</p>
                <p className="text-xs text-slate-400 mt-0.5">Max Vault APY</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">&lt;15ms</p>
                <p className="text-xs text-slate-400 mt-0.5">Order Routing</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Terminal Preview */}
          <motion.div
            id="terminal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 26 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl bg-[#0d111a]/90 border border-white/10 p-5 md:p-6 shadow-2xl backdrop-blur-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Terminal Topbar */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-xs font-mono text-slate-400">
                    ADMERCE://TERMINAL
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLivePulse((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-400"
                >
                  <Radio size={12} className={livePulse ? "animate-pulse" : ""} />
                  {livePulse ? "LIVE FEED" : "PAUSED"}
                </button>
              </div>

              {/* Asset Switcher */}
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
                          : "bg-white/[0.02] border-white/5 hover:border-white/15"
                      }`}
                    >
                      <p className="text-[11px] font-bold text-white truncate">
                        {asset.symbol}
                      </p>
                      <p
                        className={`text-[10px] font-semibold mt-0.5 ${
                          asset.change >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {asset.change >= 0 ? "+" : ""}
                        {asset.change.toFixed(2)}%
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Price + SVG Area Chart */}
              <div className="mt-5 p-4 rounded-2xl bg-black/40 border border-white/5">
                <div className="flex items-end justify-between gap-4 mb-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {activeAsset.name} · {activeAsset.symbol}
                    </p>
                    <p className="text-3xl font-extrabold text-white font-mono tracking-tight mt-0.5">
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
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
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

              {/* Quick Trade Strip */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="sm:col-span-5">
                  <p className="text-[11px] text-slate-400 mb-1">
                    Quick Leverage
                  </p>
                  <div className="flex items-center gap-2">
                    <Sliders size={14} className="text-cyan-400" />
                    <input
                      type="range"
                      min={1}
                      max={25}
                      value={leverage}
                      onChange={(e) => setLeverage(Number(e.target.value))}
                      className="ad-slider"
                    />
                    <span className="text-xs font-mono font-bold text-cyan-300 w-9 text-right">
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
                    className="flex-1 py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-extrabold text-center transition"
                  >
                    SELL
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* LIVE MARQUEE STRIP */}
        <section className="border-y border-white/5 bg-[#0a0e17]/80 py-4">
          <div className="ad-marquee">
            <div className="ad-marquee-track">
              {[...heroAssets, ...heroAssets, ...heroAssets, ...heroAssets].map(
                (a, i) => (
                  <div
                    key={`${a.symbol}-${i}`}
                    className="flex items-center gap-4 px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 min-w-[185px]"
                  >
                    <span className="text-xs font-bold text-white">
                      {a.symbol}
                    </span>
                    <span className="text-xs font-mono text-slate-300">
                      $
                      {a.price.toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        a.change >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {a.change >= 0 ? "+" : ""}
                      {a.change.toFixed(2)}%
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* BENTO FEATURES */}
        <section id="features" className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              Built for serious execution
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mt-2">
              Everything you need in one unified brokerage architecture
            </h2>
            <p className="text-sm md:text-base text-slate-400 mt-3">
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
                  className="rounded-3xl bg-[#0d111a]/80 border border-white/5 hover:border-cyan-400/30 p-6 transition-all flex flex-col justify-between gap-5 group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon size={21} className={feat.accent} />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-5">
                      {feat.title}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-400 mt-2 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition"
                  >
                    Try in Dashboard <ArrowRight size={13} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE RISK & YIELD SIMULATOR */}
        <section id="simulator" className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
          <div className="rounded-3xl bg-gradient-to-br from-[#0d121d] via-[#101624] to-[#0c1018] border border-white/10 p-6 md:p-10 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
                  Personalized Onboarding Preview
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                  Simulate your Admerce Risk & Yield Blend
                </h2>
                <p className="text-sm text-slate-400 mt-2 max-w-2xl">
                  Choose a risk profile and allocation amount to preview how
                  Admerce combines Yield Subscriptions, Copy Experts, and Spot
                  crypto.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300">
                <RefreshCw size={13} className="text-cyan-400" />
                Matches Onboarding Profile
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Controls */}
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
                            ? "bg-white/10 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                            : "bg-black/30 border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-bold ${p.color}`}>
                            {p.label}
                          </span>
                          <span className="text-xs font-mono font-bold text-white">
                            {p.apy}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-slate-300">
                      Simulated Capital Allocation (USD)
                    </label>
                    <span className="text-base font-extrabold text-cyan-300 font-mono">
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
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>$500</span>
                    <span>$25,000</span>
                    <span>$50,000</span>
                  </div>
                </div>

                {/* Allocation Bars */}
                <div className="space-y-3 pt-2">
                  {[
                    {
                      label: "Yield Subscriptions",
                      pct: activeRisk.yieldWeight,
                      color: "bg-emerald-400",
                    },
                    {
                      label: "Copy Experts Allocation",
                      pct: activeRisk.copyWeight,
                      color: "bg-cyan-400",
                    },
                    {
                      label: "Spot / Quick Trade Reserve",
                      pct: activeRisk.spotWeight,
                      color: "bg-violet-400",
                    },
                  ].map((bar) => (
                    <div key={bar.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{bar.label}</span>
                        <span className="font-mono font-bold text-white">
                          {bar.pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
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

              {/* Output Card */}
              <div className="lg:col-span-5 rounded-3xl bg-black/50 border border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-400">
                    Projected Blended APY
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      activeRisk.id === "conservative"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : activeRisk.id === "balanced"
                        ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {activeRisk.label}
                  </span>
                </div>

                <div>
                  <p className="text-4xl font-black text-white font-mono">
                    {activeRisk.apy}%
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Max historical drawdown:{" "}
                    <span className="text-white font-semibold">
                      {activeRisk.drawdown}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
                    <p className="text-[11px] text-slate-400">
                      Est. Monthly Yield
                    </p>
                    <p className="text-lg font-bold text-emerald-400 mt-1 font-mono">
                      +${projectedMonthly.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
                    <p className="text-[11px] text-slate-400">
                      Est. Yearly Yield
                    </p>
                    <p className="text-lg font-bold text-cyan-300 mt-1 font-mono">
                      +${projectedYearly.toLocaleString()}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  className="block w-full py-3.5 rounded-2xl text-center text-sm font-extrabold text-black bg-cyan-400 hover:bg-cyan-300 transition shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                >
                  Start with {activeRisk.label} Profile
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY & COMPLIANCE */}
        <section id="security" className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Institutional Custody & Compliance
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Engineered to protect every deposit, trade, and withdrawal
              </h2>
              <p className="text-sm md:text-base text-slate-400 leading-relaxed">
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
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs font-semibold text-slate-200"
                  >
                    <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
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
                    className="rounded-3xl bg-[#0d111a]/80 border border-white/5 p-6 hover:border-white/15 transition"
                  >
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
                      <Icon size={19} />
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-4xl mx-auto px-4 md:px-8 py-16 md:py-24">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-2">
              Everything about Admerce
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[#0d111a]/80 border border-white/5 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm md:text-base font-bold text-white">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-slate-400 transition-transform ${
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
                        className="px-5 pb-4 text-xs md:text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-3"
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

        {/* FINAL CTA */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
          <div className="rounded-3xl bg-gradient-to-r from-cyan-500/15 via-blue-600/15 to-violet-600/15 border border-cyan-400/25 p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.2),transparent_60%)] pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                Ready to trade, copy, and earn on Admerce?
              </h2>
              <p className="text-sm md:text-base text-slate-300">
                Launch the dashboard, complete your personalized risk setup, and
                start building your portfolio in minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-sm shadow-[0_0_25px_rgba(34,211,238,0.4)] transition"
                >
                  Launch Dashboard <ArrowRight size={16} />
                </Link>
                <Link
                  href="/copy-experts"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-bold text-white transition"
                >
                  Browse Copy Experts
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#070a10] py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Sparkles size={16} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Admerce</p>
              <p className="text-[11px] text-slate-500">
                Institutional Crypto Brokerage
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <Link href="/dashboard" className="hover:text-white transition">
              Dashboard
            </Link>
            <Link href="/markets" className="hover:text-white transition">
              Markets
            </Link>
            <Link href="/copy-experts" className="hover:text-white transition">
              Copy Experts
            </Link>
            <Link href="/subscriptions" className="hover:text-white transition">
              Subscriptions
            </Link>
            <Link href="/kyc" className="hover:text-white transition">
              KYC
            </Link>
            <Link href="/settings" className="hover:text-white transition">
              Settings
            </Link>
          </div>

          <p className="text-[11px] text-slate-500">
            © {new Date().getFullYear()} Admerce. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}