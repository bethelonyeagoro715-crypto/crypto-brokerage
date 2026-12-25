"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Star,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Pause,
  Play,
  ArrowUpDown,
  Zap,
  X,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  Activity,
  ArrowUpRight,
  Layers,
  Sparkles,
  BarChart3,
} from "lucide-react";
import { mockCryptos } from "@/lib/mockData";
import { useLedger } from "@/lib/ledgerStore";

type MarketCategory = "Crypto" | "Forex" | "Commodities" | "Indices";

interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  price: number;
  change: number;
  high24h: number;
  low24h: number;
  volume: string;
  icon: string;
  color: string;
  history: number[];
}

const EXTRA_ASSETS: MarketAsset[] = [
  {
    id: "fx-eurusd",
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    category: "Forex",
    price: 1.0842,
    change: 0.18,
    high24h: 1.0875,
    low24h: 1.0798,
    volume: "$1.4B",
    icon: "€",
    color: "from-blue-500/30 to-indigo-600/30",
    history: [1.081, 1.082, 1.083, 1.0825, 1.084, 1.0842],
  },
  {
    id: "fx-gbpusd",
    symbol: "GBP/USD",
    name: "British Pound / US Dollar",
    category: "Forex",
    price: 1.2715,
    change: -0.24,
    high24h: 1.276,
    low24h: 1.268,
    volume: "$980M",
    icon: "£",
    color: "from-purple-500/30 to-fuchsia-600/30",
    history: [1.275, 1.274, 1.273, 1.274, 1.272, 1.2715],
  },
  {
    id: "fx-xauusd",
    symbol: "XAU/USD",
    name: "Gold Spot / US Dollar",
    category: "Commodities",
    price: 2648.4,
    change: 0.64,
    high24h: 2661.2,
    low24h: 2629.0,
    volume: "$2.1B",
    icon: "Au",
    color: "from-amber-500/30 to-yellow-600/30",
    history: [2632, 2638, 2635, 2642, 2646, 2648.4],
  },
  {
    id: "cmd-wti",
    symbol: "USOIL/USD",
    name: "Crude Oil WTI",
    category: "Commodities",
    price: 71.35,
    change: -0.85,
    high24h: 72.4,
    low24h: 70.9,
    volume: "$640M",
    icon: "Oil",
    color: "from-rose-500/30 to-orange-600/30",
    history: [72.2, 72.0, 71.8, 71.6, 71.5, 71.35],
  },
  {
    id: "idx-spx",
    symbol: "SPX500",
    name: "S&P 500 Index",
    category: "Indices",
    price: 5984.2,
    change: 0.42,
    high24h: 6002.0,
    low24h: 5948.0,
    volume: "$5.8B",
    icon: "SP",
    color: "from-emerald-500/30 to-teal-600/30",
    history: [5955, 5964, 5960, 5972, 5978, 5984.2],
  },
  {
    id: "idx-nas",
    symbol: "NAS100",
    name: "Nasdaq 100 Index",
    category: "Indices",
    price: 21145.8,
    change: 0.78,
    high24h: 21210.0,
    low24h: 20940.0,
    volume: "$6.4B",
    icon: "NQ",
    color: "from-cyan-500/30 to-blue-600/30",
    history: [20980, 21020, 21050, 21080, 21110, 21145.8],
  },
];

function buildCryptoAssets(): MarketAsset[] {
  return mockCryptos.map((c, idx) => {
    const symbol = c.symbol || `SYM${idx + 1}`;
    const price = typeof c.price === "number" && c.price > 0 ? c.price : 100 + idx * 25;
    const change = typeof c.change === "number" ? c.change : idx % 2 === 0 ? 1.45 : -0.62;
    const history = [
      price * 0.96,
      price * 0.975,
      price * 0.985,
      price * 1.01,
      price * 0.996,
      price,
    ].map((v) => Number(v.toFixed(price < 5 ? 4 : 2)));

    return {
      id: c.id || `crypto-${symbol.toLowerCase()}`,
      symbol: `${symbol.replace("/USD", "")}/USD`,
      name: c.name || symbol,
      category: "Crypto" as MarketCategory,
      price,
      change,
      high24h: Number((price * 1.035).toFixed(price < 5 ? 4 : 2)),
      low24h: Number((price * 0.965).toFixed(price < 5 ? 4 : 2)),
      volume: idx % 2 === 0 ? "$1.8B" : "$740M",
      icon: c.icon || symbol.slice(0, 1),
      color: "from-cyan-500/30 to-blue-600/30",
      history,
    };
  });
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

// Watchlist external store (React 19 lint-safe)
const WATCHLIST_KEY = "admerce_watchlist_v1";
const WATCHLIST_EVENT = "admerce-watchlist";
const EMPTY_WATCHLIST: string[] = [];

let cachedWatchRaw: string | null = null;
let cachedWatch: string[] = EMPTY_WATCHLIST;

function getWatchSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_WATCHLIST;
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (raw !== cachedWatchRaw) {
      cachedWatchRaw = raw;
      cachedWatch = raw ? (JSON.parse(raw) as string[]) : EMPTY_WATCHLIST;
    }
    return cachedWatch;
  } catch {
    return EMPTY_WATCHLIST;
  }
}

function getWatchServerSnapshot(): string[] {
  return EMPTY_WATCHLIST;
}

function subscribeWatch(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(WATCHLIST_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(WATCHLIST_EVENT, cb);
  };
}

function saveWatchlist(next: string[]): void {
  if (typeof window === "undefined") return;
  cachedWatchRaw = JSON.stringify(next);
  cachedWatch = next;
  window.localStorage.setItem(WATCHLIST_KEY, cachedWatchRaw);
  window.dispatchEvent(new Event(WATCHLIST_EVENT));
}

type SortKey = "change_desc" | "change_asc" | "price_desc" | "name_asc";

export default function MarketsPage() {
  const { ledger, addTrade } = useLedger();
  const watchlist = useSyncExternalStore(
    subscribeWatch,
    getWatchSnapshot,
    getWatchServerSnapshot
  );

  const [assets, setAssets] = useState<MarketAsset[]>(() => [
    ...buildCryptoAssets(),
    ...EXTRA_ASSETS,
  ]);
  const [live, setLive] = useState(true);
  const [lastTick, setLastTick] = useState("--:--:--");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | MarketCategory | "Watchlist">("All");
  const [sortBy, setSortBy] = useState<SortKey>("change_desc");
  const [tradeAsset, setTradeAsset] = useState<MarketAsset | null>(null);
  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("buy");
  const [tradeAmount, setTradeAmount] = useState("250");
  const [leverage, setLeverage] = useState(5);
  const [tradeError, setTradeError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      setAssets((prev) =>
        prev.map((a) => {
          const delta = (Math.random() - 0.48) * 0.005;
          const decimals = a.price < 5 ? 4 : 2;
          const nextPrice = Number(Math.max(0.0001, a.price * (1 + delta)).toFixed(decimals));
          const nextChange = Number((a.change + delta * 100).toFixed(2));
          const nextHistory = [...a.history.slice(-14), nextPrice];
          return {
            ...a,
            price: nextPrice,
            change: nextChange,
            high24h: Math.max(a.high24h, nextPrice),
            low24h: Math.min(a.low24h, nextPrice),
            history: nextHistory,
          };
        })
      );
      setLastTick(new Date().toLocaleTimeString());
    }, 2500);
    return () => clearInterval(id);
  }, [live]);

  const toggleWatch = (id: string) => {
    const next = watchlist.includes(id)
      ? watchlist.filter((x) => x !== id)
      : [...watchlist, id];
    saveWatchlist(next);
  };

  const refreshPulse = () => {
    setAssets((prev) =>
      prev.map((a) => {
        const delta = (Math.random() - 0.46) * 0.01;
        const decimals = a.price < 5 ? 4 : 2;
        const nextPrice = Number(Math.max(0.0001, a.price * (1 + delta)).toFixed(decimals));
        const nextChange = Number((a.change + delta * 100).toFixed(2));
        return {
          ...a,
          price: nextPrice,
          change: nextChange,
          history: [...a.history.slice(-14), nextPrice],
        };
      })
    );
    setLastTick(new Date().toLocaleTimeString());
    showToast("Market pulse refreshed");
  };

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = assets.filter((a) => {
      const matchesCat =
        category === "All"
          ? true
          : category === "Watchlist"
          ? watchlist.includes(a.id)
          : a.category === category;

      const matchesQuery =
        !q ||
        a.symbol.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);

      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "change_desc") return b.change - a.change;
      if (sortBy === "change_asc") return a.change - b.change;
      if (sortBy === "price_desc") return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  }, [assets, category, query, sortBy, watchlist]);

  const bullishCount = assets.filter((a) => a.change >= 0).length;
  const bearishCount = assets.length - bullishCount;
  const topGainer = useMemo(
    () =>
      [...assets].sort((a, b) => b.change - a.change)[0] || null,
    [assets]
  );

  const cryptoAssets = useMemo(
    () => assets.filter((a) => a.category === "Crypto"),
    [assets]
  );

  const openTradeModal = (asset: MarketAsset) => {
    setTradeAsset(asset);
    setTradeSide("buy");
    setTradeAmount("250");
    setLeverage(5);
    setTradeError(null);
  };

  const handleConfirmTrade = () => {
    if (!tradeAsset) return;
    const amount = Number(tradeAmount);
    if (!amount || amount <= 0) {
      setTradeError("Enter a valid trade amount.");
      return;
    }
    if (amount > ledger.walletBalance) {
      setTradeError(
        `Insufficient balance. Available: $${ledger.walletBalance.toLocaleString(
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        )}.`
      );
      return;
    }

    addTrade({
      side: tradeSide,
      symbol: tradeAsset.symbol,
      amount,
      duration: "5 Minutes",
      leverage,
    });

    showToast(
      `${tradeSide.toUpperCase()} ${leverage}x placed on ${tradeAsset.symbol} ($${amount.toLocaleString()})`
    );
    setTradeAsset(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1600px] mx-auto space-y-5"
    >
      {/* Live Ticker Marquee */}
      <div className="ad-marquee rounded-2xl border border-white/5 bg-[#111]/60 backdrop-blur-xl p-2">
        <div className="ad-marquee-track">
          {[...cryptoAssets, ...cryptoAssets, ...cryptoAssets].map((a, idx) => (
            <div
              key={`${a.id}-${idx}`}
              className="flex items-center justify-between gap-4 min-w-[190px] bg-white/[0.03] border border-white/5 rounded-xl px-3.5 py-2.5"
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    a.change >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {a.change >= 0 ? "▲" : "▼"} {Math.abs(a.change).toFixed(2)}%
                </p>
                <p className="text-sm font-bold text-white mt-0.5">
                  ${a.price.toLocaleString()}
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {a.icon}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_18px_rgba(34,211,238,0.2)]">
            <BarChart3 size={21} />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Markets
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                  live
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    live ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                  }`}
                />
                {live ? "Live Feed" : "Paused"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live prices, watchlist, and instant execution across Crypto, Forex, Commodities & Indices.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-[#111]/60 border border-white/10 text-[11px] font-mono text-slate-300">
            Last tick: <span className="text-cyan-300">{lastTick}</span>
          </div>
          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            {live ? (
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
            onClick={refreshPulse}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <Link
            href="/trading-history"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
          >
            <ArrowUpRight size={14} /> Trading History
          </Link>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tracked Assets</span>
            <Layers size={15} className="text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{assets.length}</p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Market Breadth</span>
            <Activity size={15} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            <span className="text-emerald-400">{bullishCount}</span>
            <span className="text-slate-500 text-sm mx-1.5">/</span>
            <span className="text-rose-400">{bearishCount}</span>
          </p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Top Gainer</span>
            <TrendingUp size={15} className="text-emerald-400" />
          </div>
          <p className="text-lg font-bold text-white mt-2 truncate">
            {topGainer ? topGainer.symbol : "—"}
          </p>
          <p className="text-[11px] font-semibold text-emerald-400">
            {topGainer ? `+${topGainer.change.toFixed(2)}%` : ""}
          </p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Watchlist</span>
            <Star size={15} className="text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{watchlist.length}</p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Wallet Balance</span>
            <Wallet size={15} className="text-blue-400" />
          </div>
          <p className="text-xl font-bold text-white mt-2">
            $
            {ledger.walletBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>
      </div>

      {/* Controls + Table */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(["All", "Crypto", "Forex", "Commodities", "Indices", "Watchlist"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    category === cat
                      ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                      : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {cat === "Watchlist" ? `★ Watchlist (${watchlist.length})` : cat}
                </button>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="change_desc">Sort: Top Gainers</option>
              <option value="change_asc">Sort: Top Losers</option>
              <option value="price_desc">Sort: Highest Price</option>
              <option value="name_asc">Sort: Name A–Z</option>
            </select>

            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search symbol, name..."
                className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-56"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3.5 px-4">Asset</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">24h Change</th>
                <th className="py-3.5 px-4">24h Range</th>
                <th className="py-3.5 px-4">Trend</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-500 text-xs"
                  >
                    No assets match your filters. Try clearing search or adding to watchlist.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const positive = asset.change >= 0;
                  const sparkline = buildSparklinePoints(asset.history);
                  const isWatched = watchlist.includes(asset.id);
                  const decimals = asset.price < 5 ? 4 : 2;

                  return (
                    <tr
                      key={asset.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${asset.color} border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0`}
                          >
                            {asset.icon}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">
                              {asset.symbol}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {asset.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300">
                          {asset.category}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <p className="text-sm font-bold text-white font-mono">
                          $
                          {asset.price.toLocaleString(undefined, {
                            minimumFractionDigits: decimals,
                            maximumFractionDigits: decimals,
                          })}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Vol {asset.volume}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            positive
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                          }`}
                        >
                          {positive ? (
                            <TrendingUp size={12} />
                          ) : (
                            <TrendingDown size={12} />
                          )}
                          {positive ? "+" : ""}
                          {asset.change.toFixed(2)}%
                        </span>
                      </td>

                      <td className="py-4 px-4 text-[11px] text-slate-400 font-mono whitespace-nowrap">
                        ${asset.low24h.toLocaleString()} – ${asset.high24h.toLocaleString()}
                      </td>

                      <td className="py-4 px-4">
                        <div className="w-28 h-10">
                          <svg
                            viewBox="0 0 100 40"
                            className="w-full h-full overflow-visible"
                            preserveAspectRatio="none"
                          >
                            <polyline
                              fill="none"
                              stroke={positive ? "#34d399" : "#fb7185"}
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={sparkline}
                            />
                          </svg>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleWatch(asset.id)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                            title="Toggle watchlist"
                          >
                            <Star
                              size={15}
                              className={
                                isWatched
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-400"
                              }
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => openTradeModal(asset)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)] transition"
                          >
                            <Zap size={13} /> Trade
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Trade Modal */}
      <AnimatePresence>
        {tradeAsset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setTradeAsset(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Quick Trade · {tradeAsset.symbol}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tradeAsset.name} · Live ${tradeAsset.price.toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTradeAsset(null)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Buy/Sell toggle */}
              <div className="grid grid-cols-2 gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    setTradeSide("buy");
                    setTradeError(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition ${
                    tradeSide === "buy"
                      ? "bg-emerald-500 text-black"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTradeSide("sell");
                    setTradeError(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition ${
                    tradeSide === "sell"
                      ? "bg-rose-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  SELL
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs text-slate-400">
                    Amount (USD)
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
                  step="any"
                  value={tradeAmount}
                  onChange={(e) => {
                    setTradeAmount(e.target.value);
                    setTradeError(null);
                  }}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-xl font-bold text-white focus:outline-none focus:border-cyan-400"
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[100, 250, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setTradeAmount(String(preset));
                        setTradeError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300"
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs text-slate-400">
                    Leverage: <span className="text-cyan-400 font-bold">{leverage}x</span>
                  </label>
                  <span className="text-[11px] text-slate-500">1x – 25x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={leverage}
                  onChange={(e) => setLeverage(Number(e.target.value))}
                  className="ad-slider"
                />
              </div>

              {tradeError && (
                <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{tradeError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setTradeAsset(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmTrade}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                >
                  <Zap size={14} /> Confirm {tradeSide.toUpperCase()}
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