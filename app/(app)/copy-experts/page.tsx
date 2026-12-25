"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  TrendingUp,
  ShieldCheck,
  Award,
  Search,
  Play,
  Pause,
  Square,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Sparkles,
  Clock,
  Star,
  Activity,
  Target,
  BadgeCheck,
  Layers,
  Percent,
  RefreshCw,
} from "lucide-react";
import { useLedger } from "@/lib/ledgerStore";

type RiskLevel = "Low" | "Medium" | "High";

interface Expert {
  id: string;
  name: string;
  handle: string;
  initials: string;
  strategy: string;
  verified: boolean;
  roi: number;
  winRate: number;
  risk: RiskLevel;
  drawdown: number;
  copiers: number;
  aum: string;
  minAllocation: number;
  feePercent: number;
  pairs: string[];
  sparkline: number[];
  description: string;
  color: string;
  trades30d: number;
}

interface CopyPosition {
  id: string;
  expertId: string;
  expertName: string;
  allocated: number;
  pnl: number;
  pnlPercent: number;
  status: "Active" | "Paused";
  started: string;
  risk: RiskLevel;
}

interface CopyHistoryItem {
  id: string;
  expertName: string;
  action: "Started Copying" | "Stopped Copying" | "Paused" | "Resumed";
  amount: number;
  date: string;
}

interface CopyState {
  positions: CopyPosition[];
  history: CopyHistoryItem[];
}

const STORAGE_KEY = "admerce_copy_trading_v1";
const EVENT_NAME = "admerce-copy-trading";

const EXPERTS: Expert[] = [
  {
    id: "EXP-01",
    name: "Elena Vance",
    handle: "@elenamacro",
    initials: "EV",
    strategy: "Macro Momentum",
    verified: true,
    roi: 184.2,
    winRate: 78,
    risk: "Low",
    drawdown: 6.4,
    copiers: 1284,
    aum: "$4.8M",
    minAllocation: 250,
    feePercent: 15,
    pairs: ["BTC/USD", "ETH/USD", "SOL/USD"],
    sparkline: [12, 18, 15, 24, 28, 26, 34, 39, 37, 46],
    description:
      "Swing trader focused on high-liquidity majors during macro momentum phases with strict stop discipline.",
    color: "from-cyan-500/30 to-blue-600/30",
    trades30d: 42,
  },
  {
    id: "EXP-02",
    name: "Marcus Chen",
    handle: "@mchen_scalps",
    initials: "MC",
    strategy: "ETH Scalper",
    verified: true,
    roi: 142.8,
    winRate: 72,
    risk: "Medium",
    drawdown: 11.2,
    copiers: 2105,
    aum: "$6.2M",
    minAllocation: 100,
    feePercent: 12,
    pairs: ["ETH/USD", "ETH/BTC", "ARB/USD"],
    sparkline: [10, 14, 13, 19, 18, 25, 22, 30, 32, 36],
    description:
      "High-frequency ETH scalp specialist using order-flow imbalance and micro breakout entries.",
    color: "from-indigo-500/30 to-purple-600/30",
    trades30d: 186,
  },
  {
    id: "EXP-03",
    name: "Aisha Bello",
    handle: "@aisha_alt",
    initials: "AB",
    strategy: "Altcoin Swing",
    verified: true,
    roi: 228.6,
    winRate: 69,
    risk: "High",
    drawdown: 18.9,
    copiers: 864,
    aum: "$2.9M",
    minAllocation: 500,
    feePercent: 20,
    pairs: ["SOL/USD", "AVAX/USD", "LINK/USD"],
    sparkline: [8, 16, 12, 27, 24, 38, 35, 52, 49, 64],
    description:
      "Aggressive altcoin trend rider targeting multi-week breakouts with position sizing limits.",
    color: "from-rose-500/30 to-orange-500/30",
    trades30d: 31,
  },
  {
    id: "EXP-04",
    name: "David Okafor",
    handle: "@dokafor_grid",
    initials: "DO",
    strategy: "BTC Grid & Delta",
    verified: true,
    roi: 96.4,
    winRate: 81,
    risk: "Low",
    drawdown: 4.8,
    copiers: 3420,
    aum: "$9.1M",
    minAllocation: 150,
    feePercent: 10,
    pairs: ["BTC/USD", "BTC/USDT"],
    sparkline: [18, 20, 22, 23, 26, 28, 30, 33, 35, 38],
    description:
      "Systematic BTC range/grid trader focused on capital preservation and low drawdown compounding.",
    color: "from-emerald-500/30 to-cyan-600/30",
    trades30d: 64,
  },
  {
    id: "EXP-05",
    name: "Sofia Alvarez",
    handle: "@sofiadefi",
    initials: "SA",
    strategy: "DeFi Yield Arb",
    verified: true,
    roi: 118.9,
    winRate: 74,
    risk: "Medium",
    drawdown: 8.7,
    copiers: 1590,
    aum: "$5.4M",
    minAllocation: 300,
    feePercent: 14,
    pairs: ["UNI/USD", "AAVE/USD", "MKR/USD"],
    sparkline: [14, 17, 21, 19, 26, 29, 27, 34, 37, 41],
    description:
      "DeFi relative-value and yield arbitrage across blue-chip governance tokens.",
    color: "from-violet-500/30 to-fuchsia-600/30",
    trades30d: 58,
  },
  {
    id: "EXP-06",
    name: "Kenji Sato",
    handle: "@kenji_quant",
    initials: "KS",
    strategy: "Quant Futures",
    verified: true,
    roi: 165.3,
    winRate: 75,
    risk: "Medium",
    drawdown: 9.5,
    copiers: 2760,
    aum: "$7.8M",
    minAllocation: 200,
    feePercent: 15,
    pairs: ["BTCUSDT.PERP", "ETHUSDT.PERP", "SOLUSDT.PERP"],
    sparkline: [11, 15, 20, 22, 27, 31, 29, 38, 43, 48],
    description:
      "Quantitative perpetual futures momentum strategy with volatility-adjusted leverage.",
    color: "from-sky-500/30 to-blue-700/30",
    trades30d: 94,
  },
];

const defaultCopyState: CopyState = {
  positions: [
    {
      id: "CP-102",
      expertId: "EXP-04",
      expertName: "David Okafor",
      allocated: 1000,
      pnl: 128.4,
      pnlPercent: 12.84,
      status: "Active",
      started: "Dec 02, 2026",
      risk: "Low",
    },
  ],
  history: [
    {
      id: "CH-881",
      expertName: "David Okafor",
      action: "Started Copying",
      amount: 1000,
      date: "Dec 02, 2026",
    },
    {
      id: "CH-879",
      expertName: "Elena Vance",
      action: "Stopped Copying",
      amount: 500,
      date: "Nov 21, 2026",
    },
  ],
};

let copyIdCounter = 0;

function createCopyId(prefix: "CP" | "CH"): string {
  copyIdCounter += 1;
  return `${prefix}-${String(copyIdCounter).padStart(3, "0")}`;
}

function normalizeCopyState(raw: Partial<CopyState> | null): CopyState {
  if (!raw) return defaultCopyState;
  return {
    positions: Array.isArray(raw.positions)
      ? raw.positions
      : defaultCopyState.positions,
    history: Array.isArray(raw.history)
      ? raw.history
      : defaultCopyState.history,
  };
}

let cachedRaw: string | null = null;
let cachedState: CopyState = defaultCopyState;

function getSnapshot(): CopyState {
  if (typeof window === "undefined") return defaultCopyState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedState = raw
        ? normalizeCopyState(JSON.parse(raw) as Partial<CopyState>)
        : defaultCopyState;
    }
    return cachedState;
  } catch {
    return defaultCopyState;
  }
}

function getServerSnapshot(): CopyState {
  return defaultCopyState;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT_NAME, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT_NAME, cb);
  };
}

function saveCopyState(next: CopyState): void {
  if (typeof window === "undefined") return;
  cachedRaw = JSON.stringify(next);
  cachedState = next;
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  window.dispatchEvent(new Event(EVENT_NAME));
}

function resetCopyState(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedState = defaultCopyState;
  window.dispatchEvent(new Event(EVENT_NAME));
}

function buildSparklinePoints(values: number[]): string {
  if (values.length === 0) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = 100 / Math.max(1, values.length - 1);
  return values
    .map((v, i) => {
      const x = Number((i * stepX).toFixed(2));
      const y = Number((38 - ((v - min) / range) * 32).toFixed(2));
      return `${x},${y}`;
    })
    .join(" ");
}

export default function CopyExpertsPage() {
  const copyState = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const { ledger } = useLedger();

  const [tab, setTab] = useState<"experts" | "copied" | "history">("experts");
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<"All" | RiskLevel>("All");
  const [sortBy, setSortBy] = useState<"roi" | "risk" | "copiers" | "winRate">(
    "roi"
  );

  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);
  const [allocation, setAllocation] = useState("500");
  const [riskAccepted, setRiskAccepted] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activePositionFor = (expertId: string): CopyPosition | undefined =>
    copyState.positions.find((p) => p.expertId === expertId);

  const filteredExperts = useMemo(() => {
    const list = EXPERTS.filter((e) => {
      const q = query.toLowerCase();
      const matchesQuery =
        e.name.toLowerCase().includes(q) ||
        e.handle.toLowerCase().includes(q) ||
        e.strategy.toLowerCase().includes(q) ||
        e.pairs.some((p) => p.toLowerCase().includes(q));
      const matchesRisk = riskFilter === "All" || e.risk === riskFilter;
      return matchesQuery && matchesRisk;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "roi") return b.roi - a.roi;
      if (sortBy === "copiers") return b.copiers - a.copiers;
      if (sortBy === "winRate") return b.winRate - a.winRate;
      const riskRank: Record<RiskLevel, number> = { Low: 1, Medium: 2, High: 3 };
      return riskRank[a.risk] - riskRank[b.risk];
    });
  }, [query, riskFilter, sortBy]);

  const totalAllocated = copyState.positions.reduce(
    (s, p) => s + p.allocated,
    0
  );
  const totalPnl = copyState.positions.reduce((s, p) => s + p.pnl, 0);
  const activeCopies = copyState.positions.filter(
    (p) => p.status === "Active"
  ).length;

  const copiedWinRate = useMemo(() => {
    if (copyState.positions.length === 0) return 0;
    const experts = copyState.positions
      .map((p) => EXPERTS.find((e) => e.id === p.expertId))
      .filter((e): e is Expert => Boolean(e));
    if (experts.length === 0) return 0;
    return Math.round(
      experts.reduce((s, e) => s + e.winRate, 0) / experts.length
    );
  }, [copyState.positions]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const openCopyModal = (expert: Expert) => {
    setSelectedExpert(expert);
    setAllocation(String(expert.minAllocation));
    setRiskAccepted(false);
    setModalError(null);
  };

  const closeCopyModal = () => {
    setSelectedExpert(null);
    setModalError(null);
    setRiskAccepted(false);
  };

  const handleConfirmCopy = () => {
    if (!selectedExpert) return;
    const num = Number(allocation);

    if (!num || num <= 0) {
      setModalError("Enter a valid allocation amount.");
      return;
    }
    if (num < selectedExpert.minAllocation) {
      setModalError(
        `Minimum allocation for ${selectedExpert.name} is $${selectedExpert.minAllocation}.`
      );
      return;
    }
    if (num > ledger.walletBalance) {
      setModalError(
        `Insufficient balance. Available: $${ledger.walletBalance.toLocaleString(
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        )}.`
      );
      return;
    }
    if (!riskAccepted) {
      setModalError("Please acknowledge the copy-trading risk disclosure.");
      return;
    }

    const existing = activePositionFor(selectedExpert.id);
    if (existing) {
      setModalError("You are already copying this expert.");
      return;
    }

    const positionId = createCopyId("CP");
    const historyId = createCopyId("CH");

    const newPosition: CopyPosition = {
      id: positionId,
      expertId: selectedExpert.id,
      expertName: selectedExpert.name,
      allocated: num,
      pnl: 0,
      pnlPercent: 0,
      status: "Active",
      started: "Just now",
      risk: selectedExpert.risk,
    };

    const newHistory: CopyHistoryItem = {
      id: historyId,
      expertName: selectedExpert.name,
      action: "Started Copying",
      amount: num,
      date: "Just now",
    };

    saveCopyState({
      positions: [newPosition, ...copyState.positions],
      history: [newHistory, ...copyState.history],
    });

    closeCopyModal();
    setTab("copied");
    showToast(`Now copying ${selectedExpert.name} with $${num.toLocaleString()}`);
  };

  const handleTogglePause = (position: CopyPosition) => {
    const nextStatus: "Active" | "Paused" =
      position.status === "Active" ? "Paused" : "Active";
    const action: CopyHistoryItem["action"] =
      nextStatus === "Paused" ? "Paused" : "Resumed";

    const updatedPositions = copyState.positions.map((p) =>
      p.id === position.id ? { ...p, status: nextStatus } : p
    );

    const hist: CopyHistoryItem = {
      id: createCopyId("CH"),
      expertName: position.expertName,
      action,
      amount: position.allocated,
      date: "Just now",
    };

    saveCopyState({
      positions: updatedPositions,
      history: [hist, ...copyState.history],
    });

    showToast(
      `${position.expertName} copy ${nextStatus === "Paused" ? "paused" : "resumed"}`
    );
  };

  const handleStopCopy = (position: CopyPosition) => {
    const updatedPositions = copyState.positions.filter(
      (p) => p.id !== position.id
    );

    const hist: CopyHistoryItem = {
      id: createCopyId("CH"),
      expertName: position.expertName,
      action: "Stopped Copying",
      amount: position.allocated,
      date: "Just now",
    };

    saveCopyState({
      positions: updatedPositions,
      history: [hist, ...copyState.history],
    });

    showToast(`Stopped copying ${position.expertName}`);
  };

  const handleResetDemo = () => {
    resetCopyState();
    setTab("experts");
    showToast("Copy trading demo reset");
  };

  const riskBadgeClass = (risk: RiskLevel) => {
    if (risk === "Low")
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (risk === "Medium")
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-rose-500/10 text-rose-400 border-rose-500/20";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1500px] mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.2)]">
              <Users size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Copy Trading
              </h1>
              <p className="text-xs text-slate-400">
                Mirror verified expert traders automatically and track performance in real time.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-[#111]/60 border border-white/10 flex items-center gap-2 text-xs">
            <Wallet size={15} className="text-cyan-400" />
            <span className="text-slate-400">Available:</span>
            <span className="font-bold text-white">
              $
              {ledger.walletBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
          >
            <RefreshCw size={14} /> Reset Demo
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Active Copy Positions",
            value: String(activeCopies),
            sub: `${copyState.positions.length} total linked`,
            icon: Layers,
            accent: "text-cyan-400",
          },
          {
            label: "Total Allocated",
            value: `$${totalAllocated.toLocaleString()}`,
            sub: "Across copied experts",
            icon: Wallet,
            accent: "text-blue-400",
          },
          {
            label: "Net Copy PnL",
            value: `${totalPnl >= 0 ? "+" : "-"}$${Math.abs(totalPnl).toFixed(2)}`,
            sub: totalAllocated > 0
              ? `${((totalPnl / totalAllocated) * 100).toFixed(2)}% return`
              : "No active allocation",
            icon: TrendingUp,
            accent: totalPnl >= 0 ? "text-emerald-400" : "text-rose-400",
          },
          {
            label: "Avg Expert Win Rate",
            value: `${copiedWinRate}%`,
            sub: "Among copied traders",
            icon: Target,
            accent: "text-amber-400",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{kpi.label}</span>
                <Icon size={16} className={kpi.accent} />
              </div>
              <p className={`text-2xl font-bold mt-2.5 ${kpi.accent}`}>
                {kpi.value}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Tabs & Controls */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "experts", label: "Discover Experts" },
              { key: "copied", label: `My Copied Experts (${copyState.positions.length})` },
              { key: "history", label: "Copy History" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() =>
                  setTab(t.key as "experts" | "copied" | "history")
                }
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                  tab === t.key
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "experts" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search expert, strategy, pair..."
                  className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-56"
                />
              </div>

              <select
                value={riskFilter}
                onChange={(e) =>
                  setRiskFilter(e.target.value as "All" | RiskLevel)
                }
                className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="All">All Risk</option>
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "roi" | "risk" | "copiers" | "winRate"
                  )
                }
                className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="roi">Sort: Top ROI</option>
                <option value="winRate">Sort: Win Rate</option>
                <option value="copiers">Sort: Most Copied</option>
                <option value="risk">Sort: Lowest Risk</option>
              </select>
            </div>
          )}
        </div>

        {/* EXPERTS TAB */}
        {tab === "experts" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredExperts.map((expert, idx) => {
              const existing = activePositionFor(expert.id);
              const sparkline = buildSparklinePoints(expert.sparkline);

              return (
                <motion.div
                  key={expert.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="rounded-3xl bg-black/30 border border-white/10 hover:border-cyan-400/30 p-5 flex flex-col justify-between gap-4 transition-all"
                >
                  {/* Top */}
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${expert.color} border border-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0`}
                        >
                          {expert.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-white">
                              {expert.name}
                            </h3>
                            {expert.verified && (
                              <BadgeCheck
                                size={15}
                                className="text-cyan-400 shrink-0"
                              />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {expert.handle} · {expert.strategy}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${riskBadgeClass(
                          expert.risk
                        )}`}
                      >
                        {expert.risk} Risk
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                      {expert.description}
                    </p>

                    {/* ROI + Sparkline */}
                    <div className="mt-4 flex items-end justify-between gap-3 bg-white/[0.02] border border-white/5 rounded-2xl p-3.5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Total ROI
                        </p>
                        <p className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                          +{expert.roi}%
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {expert.trades30d} trades / 30d
                        </p>
                      </div>
                      <div className="w-28 h-12 shrink-0">
                        <svg
                          viewBox="0 0 100 40"
                          className="w-full h-full overflow-visible"
                          preserveAspectRatio="none"
                        >
                          <polyline
                            fill="none"
                            stroke="#22d3ee"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={sparkline}
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2.5">
                        <p className="text-[10px] text-slate-500">Win Rate</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {expert.winRate}%
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2.5">
                        <p className="text-[10px] text-slate-500">Drawdown</p>
                        <p className="text-xs font-bold text-rose-400 mt-0.5">
                          {expert.drawdown}%
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2.5">
                        <p className="text-[10px] text-slate-500">Copiers</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {expert.copiers.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Pairs */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {expert.pairs.map((pair) => (
                        <span
                          key={pair}
                          className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                        >
                          {pair}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                    <div className="text-[11px] text-slate-400">
                      <span>Min: </span>
                      <span className="text-white font-bold">
                        ${expert.minAllocation}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>Fee: </span>
                      <span className="text-cyan-400 font-semibold">
                        {expert.feePercent}%
                      </span>
                    </div>

                    {existing ? (
                      <button
                        type="button"
                        onClick={() => setTab("copied")}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition"
                      >
                        Copying · Manage
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCopyModal(expert)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)] transition"
                      >
                        Copy Expert
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {filteredExperts.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 text-xs">
                No experts match your search or filters.
              </div>
            )}
          </div>
        )}

        {/* COPIED TAB */}
        {tab === "copied" && (
          <div className="space-y-4">
            {copyState.positions.length === 0 ? (
              <div className="py-14 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
                  <Users size={24} />
                </div>
                <p className="text-sm font-semibold text-white">
                  You are not copying any experts yet.
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Browse Discover Experts and allocate funds to mirror verified trading strategies automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setTab("experts")}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                >
                  Discover Experts
                </button>
              </div>
            ) : (
              copyState.positions.map((pos) => {
                const expert = EXPERTS.find((e) => e.id === pos.expertId);
                return (
                  <motion.div
                    key={pos.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl bg-black/30 border border-white/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${
                          expert?.color || "from-cyan-500/30 to-blue-600/30"
                        } border border-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0`}
                      >
                        {expert?.initials || pos.expertName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-white">
                            {pos.expertName}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              pos.status === "Active"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}
                          >
                            {pos.status}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {pos.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {expert?.strategy || "Auto-copy strategy"} · Started{" "}
                          {pos.started}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
                          <div>
                            <span className="text-slate-500">Allocated: </span>
                            <span className="font-bold text-white">
                              ${pos.allocated.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">PnL: </span>
                            <span
                              className={`font-bold ${
                                pos.pnl >= 0
                                  ? "text-emerald-400"
                                  : "text-rose-400"
                              }`}
                            >
                              {pos.pnl >= 0 ? "+" : "-"}$
                              {Math.abs(pos.pnl).toFixed(2)} (
                              {pos.pnlPercent >= 0 ? "+" : ""}
                              {pos.pnlPercent.toFixed(2)}%)
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">Risk: </span>
                            <span className="text-slate-200 font-semibold">
                              {pos.risk}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePause(pos)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
                      >
                        {pos.status === "Active" ? (
                          <>
                            <Pause size={14} /> Pause
                          </>
                        ) : (
                          <>
                            <Play size={14} /> Resume
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStopCopy(pos)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 transition"
                      >
                        <Square size={13} /> Stop Copying
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === "history" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Expert</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {copyState.history.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-slate-500 text-xs"
                    >
                      No copy history yet.
                    </td>
                  </tr>
                ) : (
                  copyState.history.map((h) => (
                    <tr
                      key={h.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs text-cyan-400">
                        {h.id}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-white">
                        {h.expertName}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            h.action === "Started Copying"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : h.action === "Stopped Copying"
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}
                        >
                          {h.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-white">
                        ${h.amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400">
                        {h.date}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Risk Disclosure */}
      <div className="rounded-3xl bg-amber-500/[0.07] border border-amber-500/20 p-5 flex items-start gap-3.5">
        <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300">Copy Trading Risk Disclosure:</strong>{" "}
          Past performance of any expert trader does not guarantee future results. Copy trading involves substantial risk of loss and your allocated capital can be affected by market volatility, slippage, and strategy drawdown. You can pause or stop copying at any time.
        </div>
      </div>

      {/* Copy Allocation Modal */}
      <AnimatePresence>
        {selectedExpert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeCopyModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#11141d] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${selectedExpert.color} border border-white/10 flex items-center justify-center text-sm font-bold text-white`}
                  >
                    {selectedExpert.initials}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      Copy {selectedExpert.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {selectedExpert.strategy} · ROI +{selectedExpert.roi}% ·{" "}
                      {selectedExpert.winRate}% win rate
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCopyModal}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-slate-500">Min Allocation</p>
                  <p className="text-white font-bold mt-0.5">
                    ${selectedExpert.minAllocation}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-slate-500">Profit Fee</p>
                  <p className="text-cyan-400 font-bold mt-0.5">
                    {selectedExpert.feePercent}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-slate-500">Risk Profile</p>
                  <p className="text-white font-bold mt-0.5">
                    {selectedExpert.risk}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs text-slate-400">
                    Allocation Amount (USD)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Available: $
                    {ledger.walletBalance.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <input
                  type="number"
                  min={selectedExpert.minAllocation}
                  step="any"
                  value={allocation}
                  onChange={(e) => {
                    setAllocation(e.target.value);
                    setModalError(null);
                  }}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-lg font-bold text-white focus:outline-none focus:border-cyan-400"
                />

                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[
                    selectedExpert.minAllocation,
                    selectedExpert.minAllocation * 2,
                    500,
                    1000,
                  ]
                    .filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setAllocation(String(preset));
                          setModalError(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300"
                      >
                        ${preset.toLocaleString()}
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => {
                      setAllocation(
                        String(Math.max(0, Math.floor(ledger.walletBalance)))
                      );
                      setModalError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-[11px] font-semibold text-cyan-300"
                  >
                    MAX
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={riskAccepted}
                  onChange={(e) => {
                    setRiskAccepted(e.target.checked);
                    setModalError(null);
                  }}
                  className="mt-1 accent-cyan-400"
                />
                <span className="text-xs text-slate-400 leading-relaxed">
                  I understand copy trading carries risk of capital loss and that{" "}
                  <strong className="text-white">{selectedExpert.name}</strong>{" "}
                  charges a {selectedExpert.feePercent}% profit fee on gains.
                </span>
              </label>

              {modalError && (
                <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeCopyModal}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCopy}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                >
                  Confirm & Start Copying
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#11141d] border border-cyan-400/30 text-xs font-semibold text-cyan-300 shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 size={15} className="text-cyan-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}