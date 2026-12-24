"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  DollarSign,
  Landmark,
  TrendingUp,
  Activity,
  Sparkles,
  ShieldCheck,
  User,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Layers,
  Users,
  Wallet,
  BarChart3,
  X,
} from "lucide-react";
import { mockCryptos, chartData } from "@/lib/mockData";
import { AreaChart, Area, Tooltip, ResponsiveContainer } from "recharts";
import QuickTrade from "@/components/QuickTrade";
import { useLedger } from "@/lib/ledgerStore";

interface ProfileSnapshot {
  displayName: string;
  email: string;
  country: string;
  bio: string;
}

interface KycSnapshot {
  status: "Unverified" | "Pending Review" | "Verified";
  tier: 0 | 1 | 2 | 3;
}

interface CopySnapshot {
  positions: { id: string; status: string; allocated: number }[];
}

const SETTINGS_KEY = "admerce_settings_v1";
const SETTINGS_EVENT = "admerce-settings";
const KYC_KEY = "admerce_kyc_v1";
const KYC_EVENT = "admerce-kyc";
const COPY_KEY = "admerce_copy_trading_v1";
const COPY_EVENT = "admerce-copy-trading";

const defaultProfile: ProfileSnapshot = {
  displayName: "Alex Trader",
  email: "alex@admerce.app",
  country: "Nigeria",
  bio: "",
};

const defaultKyc: KycSnapshot = {
  status: "Unverified",
  tier: 0,
};

const defaultCopy: CopySnapshot = {
  positions: [],
};

function normalizeProfile(raw: Partial<ProfileSnapshot> | null): ProfileSnapshot {
  if (!raw) return defaultProfile;
  return {
    displayName:
      typeof raw.displayName === "string" && raw.displayName.trim()
        ? raw.displayName
        : defaultProfile.displayName,
    email:
      typeof raw.email === "string" ? raw.email : defaultProfile.email,
    country:
      typeof raw.country === "string" ? raw.country : defaultProfile.country,
    bio: typeof raw.bio === "string" ? raw.bio : defaultProfile.bio,
  };
}

function normalizeKyc(raw: Partial<KycSnapshot> | null): KycSnapshot {
  if (!raw) return defaultKyc;
  return {
    status:
      raw.status === "Pending Review" || raw.status === "Verified"
        ? raw.status
        : "Unverified",
    tier:
      raw.tier === 1 || raw.tier === 2 || raw.tier === 3 ? raw.tier : 0,
  };
}

function normalizeCopy(raw: Partial<CopySnapshot> | null): CopySnapshot {
  if (!raw) return defaultCopy;
  return {
    positions: Array.isArray(raw.positions) ? raw.positions : [],
  };
}

let cachedProfileRaw: string | null = null;
let cachedProfile: ProfileSnapshot = defaultProfile;

function getProfileSnapshot(): ProfileSnapshot {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw !== cachedProfileRaw) {
      cachedProfileRaw = raw;
      cachedProfile = raw
        ? normalizeProfile(JSON.parse(raw) as Partial<ProfileSnapshot>)
        : defaultProfile;
    }
    return cachedProfile;
  } catch {
    return defaultProfile;
  }
}

function getProfileServerSnapshot(): ProfileSnapshot {
  return defaultProfile;
}

function subscribeProfile(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(SETTINGS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SETTINGS_EVENT, cb);
  };
}

let cachedKycRaw: string | null = null;
let cachedKyc: KycSnapshot = defaultKyc;

function getKycSnapshot(): KycSnapshot {
  if (typeof window === "undefined") return defaultKyc;
  try {
    const raw = window.localStorage.getItem(KYC_KEY);
    if (raw !== cachedKycRaw) {
      cachedKycRaw = raw;
      cachedKyc = raw
        ? normalizeKyc(JSON.parse(raw) as Partial<KycSnapshot>)
        : defaultKyc;
    }
    return cachedKyc;
  } catch {
    return defaultKyc;
  }
}

function getKycServerSnapshot(): KycSnapshot {
  return defaultKyc;
}

function subscribeKyc(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(KYC_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(KYC_EVENT, cb);
  };
}

let cachedCopyRaw: string | null = null;
let cachedCopy: CopySnapshot = defaultCopy;

function getCopySnapshot(): CopySnapshot {
  if (typeof window === "undefined") return defaultCopy;
  try {
    const raw = window.localStorage.getItem(COPY_KEY);
    if (raw !== cachedCopyRaw) {
      cachedCopyRaw = raw;
      cachedCopy = raw
        ? normalizeCopy(JSON.parse(raw) as Partial<CopySnapshot>)
        : defaultCopy;
    }
    return cachedCopy;
  } catch {
    return defaultCopy;
  }
}

function getCopyServerSnapshot(): CopySnapshot {
  return defaultCopy;
}

function subscribeCopy(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(COPY_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(COPY_EVENT, cb);
  };
}

export default function Home() {
  const profile = useSyncExternalStore(
    subscribeProfile,
    getProfileSnapshot,
    getProfileServerSnapshot
  );
  const kyc = useSyncExternalStore(
    subscribeKyc,
    getKycSnapshot,
    getKycServerSnapshot
  );
  const copyState = useSyncExternalStore(
    subscribeCopy,
    getCopySnapshot,
    getCopyServerSnapshot
  );
  const { ledger } = useLedger();

  const [dismissProfileBanner, setDismissProfileBanner] = useState(false);
  const [dismissKycBanner, setDismissKycBanner] = useState(false);

  // Live dashboard calculations
  const totalDeposits = ledger.deposits
    .filter((d) => d.status === "Approved")
    .reduce((s, d) => s + d.amount, 0);

  const subscriptionEarnings = ledger.subscriptions.reduce(
    (s, sub) => s + sub.earned,
    0
  );

  const refCommission = ledger.referrals.reduce(
    (s, r) => s + r.commission,
    0
  );

  const trades = ledger.transactions.filter((tx) => tx.category === "Trade");
  const totalTradesCount = trades.length;

  const activeSubs = ledger.subscriptions.filter(
    (s) => s.status === "Active"
  ).length;
  const activeCopies = copyState.positions.filter(
    (p) => p.status === "Active"
  ).length;

  const subscriptionInvested = ledger.subscriptions.reduce(
    (s, sub) => s + sub.amount,
    0
  );

  const KPI_CARDS = [
    {
      title: "TOTAL PROFITS",
      value: `+$${subscriptionEarnings.toFixed(2)}`,
      sub: `${activeSubs} active yield plans`,
      icon: TrendingUp,
      color: "text-cyan-400 border-cyan-400",
      href: "/subscriptions/earnings",
    },
    {
      title: "TOTAL DEPOSITS",
      value: `$${totalDeposits.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: `${ledger.deposits.length} deposit records`,
      icon: Landmark,
      color: "text-emerald-400 border-emerald-400",
      href: "/wallet/deposits",
    },
    {
      title: "REF COMMISSION",
      value: `$${refCommission.toFixed(2)}`,
      sub: `${ledger.referrals.length} referrals`,
      icon: DollarSign,
      color: "text-amber-400 border-amber-400",
      href: "/referrals",
    },
    {
      title: "TOTAL TRADES",
      value: String(totalTradesCount),
      sub: `${activeCopies} copied experts`,
      icon: Activity,
      color: "text-rose-400 border-rose-400",
      href: "/trading-history",
    },
  ];

  const tierLabel =
    kyc.tier === 3
      ? "Tier 3 · Institutional"
      : kyc.tier === 2
      ? "Tier 2 · Standard"
      : kyc.tier === 1
      ? "Tier 1 · Basic"
      : "Tier 0 · Unverified";

  return (
    <div className="max-w-[1600px] mx-auto space-y-5">
      {/* 1. Marquee Ticker */}
      <div className="ad-marquee rounded-2xl border border-white/5 bg-[#111]/60 backdrop-blur-xl p-2">
        <div className="ad-marquee-track">
          {[...mockCryptos, ...mockCryptos, ...mockCryptos].map((c, idx) => (
            <div
              key={`${c.id}-${idx}`}
              className="flex items-center justify-between gap-4 min-w-[190px] bg-white/[0.03] border border-white/5 rounded-xl px-3.5 py-2.5"
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    c.change >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {c.change >= 0 ? "▲" : "▼"} {Math.abs(c.change)}%
                </p>
                <p className="text-sm font-bold text-white mt-0.5">
                  ${c.price.toLocaleString()}
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {c.icon || c.symbol[0]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Greeting + Profile Link + Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            title="Open Profile"
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-black font-extrabold text-base shadow-[0_0_18px_rgba(34,211,238,0.3)] hover:scale-105 transition-transform shrink-0"
          >
            {(profile.displayName || "A").slice(0, 1).toUpperCase()}
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/profile"
                className="text-xl md:text-2xl font-bold text-white tracking-tight hover:text-cyan-300 transition-colors"
              >
                Hello, {profile.displayName}
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 transition"
              >
                <User size={11} /> View Profile
              </Link>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {profile.email} · {profile.country || "Global"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/kyc"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition ${
              kyc.status === "Verified"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                : kyc.status === "Pending Review"
                ? "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20"
                : "bg-purple-500/10 text-purple-300 border-purple-500/20 hover:bg-purple-500/20"
            }`}
          >
            <ShieldCheck size={13} />
            KYC: {kyc.status} · {tierLabel}
          </Link>

          <ol className="flex items-center gap-2 text-xs text-slate-400 list-none">
            <li>
              <Link href="/" className="text-cyan-400 hover:underline">
                Admerce
              </Link>
            </li>
            <li>»</li>
            <li className="text-cyan-400 font-medium">Dashboard</li>
          </ol>
        </div>
      </div>

      {/* 2.5 Mainnet-Style Action Banners (Profile + KYC) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <AnimatePresence>
          {!dismissProfileBanner && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl bg-cyan-500/[0.06] border border-cyan-500/20 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
                  <Sparkles size={17} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Complete Your Profile
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Personalize your details and preferences on your Profile screen.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/profile"
                  className="px-3.5 py-2 rounded-xl text-[11px] font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                >
                  Open Profile
                </Link>
                <button
                  type="button"
                  onClick={() => setDismissProfileBanner(true)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400"
                  aria-label="Dismiss profile banner"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!dismissKycBanner && kyc.status !== "Verified" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl bg-purple-500/[0.06] border border-purple-500/20 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                  <ShieldCheck size={17} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Verify Your Identity (KYC)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Unlock higher withdrawal limits and full subscription access.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/kyc"
                  className="px-3.5 py-2 rounded-xl text-[11px] font-bold text-white bg-purple-600 hover:bg-purple-500 transition"
                >
                  {kyc.status === "Pending Review" ? "View KYC" : "Start KYC"}
                </Link>
                <button
                  type="button"
                  onClick={() => setDismissKycBanner(true)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400"
                  aria-label="Dismiss KYC banner"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Row 1: Promo + Total Balance (7 cols) | 4 KPI Cards (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Upgrade Promo */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-5 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-indigo-700/25 border border-cyan-500/20 flex flex-col justify-between min-h-[205px] relative overflow-hidden shadow-2xl"
          >
            <div>
              <h3 className="text-white text-xl font-bold leading-snug">
                Upgrade your plan for
                <br />
                Great experience
              </h3>
              <div className="flex flex-wrap gap-2 mt-4">
                <Link
                  href="/subscriptions/new"
                  className="inline-block px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold shadow-[0_0_18px_rgba(34,211,238,0.35)] transition"
                >
                  Upgrade Now
                </Link>
                <Link
                  href="/profile"
                  className="inline-block px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/10 transition"
                >
                  Profile Setup
                </Link>
              </div>
            </div>
            <div className="text-[11px] text-cyan-200/70">
              Admerce Pro · Lower fees & priority execution
            </div>
          </motion.div>

          {/* Total Balance / Net Worth */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 flex flex-col justify-between min-h-[205px] shadow-2xl"
          >
            <div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-400">
                  Total Balance
                </span>
                <Link
                  href="/wallet/logs"
                  className="text-[11px] text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  Funds Log <ArrowUpRight size={11} />
                </Link>
              </div>
              <h4 className="text-3xl font-bold text-white mt-2 mb-1">
                $
                {ledger.walletBalance.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <small className="text-sm font-normal text-slate-400">USD</small>
              </h4>
              <p className="text-xs text-slate-400">
                <span className="text-emerald-400 font-semibold inline-flex items-center gap-1 mr-1">
                  <ArrowUp size={12} /> 11.1%
                </span>
                Outstanding balance boost
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <Link
                href="/wallet/deposit"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/25 transition"
              >
                New Deposit
              </Link>
              <Link
                href="/wallet/withdraw"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25 hover:bg-rose-500/25 transition"
              >
                Withdraw Funds
              </Link>
            </div>
          </motion.div>
        </div>

        {/* 4 KPI Cards with dashed icons */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {KPI_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <Link key={card.title} href={card.href}>
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * (i + 1) }}
                  className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 hover:border-cyan-400/30 p-4 flex items-center justify-between shadow-xl transition-all h-full"
                >
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      {card.title}
                    </p>
                    <h4 className="text-xl font-bold text-white mt-1.5">
                      {card.value}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {card.sub}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl border border-dashed ${card.color} flex items-center justify-center shrink-0`}
                  >
                    <Icon size={18} />
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Row 2: Analysis (7 cols) | Quick Trade (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-white font-semibold text-base">Analysis</h3>
            <span className="text-xs text-cyan-400 font-medium">
              BTC/USD · Live Chart
            </span>
          </div>

          <div className="p-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="adChart" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                    itemStyle={{ color: "#22d3ee" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#adChart)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <span className="font-bold text-white">BTCUSD</span>
                <span>1m</span>
                <span>30m</span>
                <span>1h</span>
                <span className="bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded">
                  D
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/markets"
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  Open Markets
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-5">
          <QuickTrade />
        </div>
      </div>

      {/* 5. Row 3: Reports (6) | Trades Flow (3) | Exchange Rate (3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-6 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-base">Reports</h3>
            <Link
              href="/transactions"
              className="text-xs text-cyan-400 hover:underline"
            >
              Audit Trail
            </Link>
          </div>
          <div className="h-48 flex items-end justify-between gap-2.5 px-2 pt-6 border-b border-white/5">
            {[35, 55, 40, 70, 50, 80, 45, 65, 30, 75].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.7, delay: i * 0.04 }}
                  className="w-full rounded-t-md bg-gradient-to-t from-cyan-500 to-blue-500/30"
                />
                <span className="text-[10px] text-slate-500">M{i + 1}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl flex flex-col justify-between"
        >
          <div>
            <h3 className="text-white font-semibold text-base mb-4">
              Trades Flow
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center mb-4">
              <div>
                <p className="text-[10px] uppercase text-slate-400">Won Trades</p>
                <h5 className="text-lg font-bold text-white mt-1">
                  {totalTradesCount > 0
                    ? Math.max(1, Math.round(totalTradesCount * 0.65))
                    : 0}
                </h5>
              </div>
              <div>
                <p className="text-[10px] uppercase text-slate-400">Total Trades</p>
                <h5 className="text-lg font-bold text-white mt-1">
                  {totalTradesCount}
                </h5>
              </div>
              <div>
                <p className="text-[10px] uppercase text-slate-400">Lost Trades</p>
                <h5 className="text-lg font-bold text-white mt-1">
                  {totalTradesCount > 0
                    ? Math.max(0, totalTradesCount - Math.round(totalTradesCount * 0.65))
                    : 0}
                </h5>
              </div>
            </div>
          </div>

          <Link
            href="/trading-history"
            className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-3 hover:bg-cyan-500/15 transition"
          >
            <div className="w-9 h-9 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
              <Activity size={16} />
            </div>
            <span className="text-xs text-slate-300 font-medium">
              Open full Trading History
            </span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl"
        >
          <h3 className="text-white font-semibold text-base mb-4">
            Exchange Rate
          </h3>
          <div className="space-y-2.5">
            {mockCryptos.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                    {c.symbol[0]}
                  </div>
                  <span className="text-xs font-semibold text-white">
                    {c.symbol}/USD
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-white">
                    ${c.price.toLocaleString()}
                  </p>
                  <p
                    className={`text-[10px] font-semibold ${
                      c.change >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {c.change >= 0 ? "+" : ""}
                    {c.change}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 5.5 Subscription Ecosystem Strip (Mainnet hybrid) */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Layers size={14} /> Subscription Ecosystem
          </div>
          <h3 className="text-lg font-bold text-white mt-1">
            Active Yield Strategies & Payouts
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 max-w-2xl">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Active Plans
            </p>
            <p className="text-lg font-bold text-white mt-0.5">{activeSubs}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Invested Capital
            </p>
            <p className="text-lg font-bold text-white mt-0.5">
              ${subscriptionInvested.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Total Earned
            </p>
            <p className="text-lg font-bold text-emerald-400 mt-0.5">
              +${subscriptionEarnings.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Copied Experts
            </p>
            <p className="text-lg font-bold text-cyan-300 mt-0.5">
              {activeCopies}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/subscriptions"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-300 transition"
          >
            Subscriptions
          </Link>
          <Link
            href="/subscriptions/earnings"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
          >
            Earnings
          </Link>
        </div>
      </div>

      {/* 6. Row 4: Latest Trades Table */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-base">
            Latest Trades
          </h3>
          <Link
            href="/trading-history"
            className="text-xs text-cyan-400 hover:underline"
          >
            View all Trades
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3 pr-4">Details</th>
                <th className="py-3 pr-4">Trade</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {trades.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-slate-500 text-xs"
                  >
                    No Data Available
                  </td>
                </tr>
              ) : (
                trades.slice(0, 5).map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="py-3.5 pr-4">
                      <p className="text-xs font-semibold text-white">
                        {tx.reference}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {tx.details}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-bold text-cyan-300">
                      {tx.asset}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-bold text-white">
                      ${tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-400">
                      {tx.date}
                    </td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                        <CheckCircle2 size={12} /> {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}