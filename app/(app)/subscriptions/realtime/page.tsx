"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio,
  Pause,
  Play,
  TrendingUp,
  TrendingDown,
  Zap,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Target,
  Layers,
  RefreshCw,
  BarChart3,
} from "lucide-react";
import { mockCryptos } from "@/lib/mockData";
import { useLedger } from "@/lib/ledgerStore";

interface LiveAsset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  history: number[];
  icon: string;
}

interface RealtimeSignal {
  id: string;
  assetSymbol: string;
  planName: string;
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
  change: number;
  price: number;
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

function getSignalFromChange(change: number): {
  signal: "BUY" | "SELL" | "HOLD";
  confidence: number;
} {
  if (change > 0.8) {
    return {
      signal: "BUY",
      confidence: Math.min(95, Math.round(78 + Math.abs(change) * 2)),
    };
  }
  if (change < -0.8) {
    return {
      signal: "SELL",
      confidence: Math.min(94, Math.round(76 + Math.abs(change) * 2)),
    };
  }
  return {
    signal: "HOLD",
    confidence: Math.round(64 + Math.abs(change) * 5),
  };
}

const BASE_CRYPTO: LiveAsset[] = mockCryptos.map((c) => {
  const symbol = c.symbol || "BTC";
  const price = typeof c.price === "number" && c.price > 0 ? c.price : 100;
  const change =
    typeof c.change === "number" ? c.change : symbol === "BTC" ? 1.56 : 0.92;
  const baseHistory = [
    price * 0.965,
    price * 0.978,
    price * 0.992,
    price * 1.006,
    price * 0.998,
    price,
  ].map((v) => Number(v.toFixed(2)));

  return {
    id: c.id || symbol,
    symbol,
    name: c.name || symbol,
    price,
    change,
    history: baseHistory,
    icon: c.icon || symbol.slice(0, 1),
  };
});

export default function RealtimeTradePage() {
  const { ledger, addTrade } = useLedger();

  const [assets, setAssets] = useState<LiveAsset[]>(BASE_CRYPTO);
  const [live, setLive] = useState(true);
  const [lastTick, setLastTick] = useState("--:--:--");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  useEffect(() => {
    if (!live) return;

    const interval = setInterval(() => {
      setAssets((prev) =>
        prev.map((asset) => {
          const delta = (Math.random() - 0.48) * 0.006;
          const nextPrice = Number(
            Math.max(0.01, asset.price * (1 + delta)).toFixed(2)
          );
          const nextChange = Number(
            (asset.change + delta * 100).toFixed(2)
          );
          const nextHistory = [
            ...asset.history.slice(-14),
            nextPrice,
          ];

          return {
            ...asset,
            price: nextPrice,
            change: nextChange,
            history: nextHistory,
          };
        })
      );
      setLastTick(new Date().toLocaleTimeString());
    }, 2500);

    return () => clearInterval(interval);
  }, [live]);

  const activeSubs = ledger.subscriptions.filter((s) => s.status === "Active");

  const totalExposure = activeSubs.reduce((s, x) => s + x.amount, 0);
  const liveBullish = assets.filter((a) => a.change > 0).length;
  const liveBearish = assets.filter((a) => a.change < 0).length;

  const signals: RealtimeSignal[] = (() => {
    const baseList =
      activeSubs.length > 0
        ? activeSubs.map((sub) => {
            const normalizedAsset = sub.asset.replace("/USD", "");
            const matched = assets.find(
              (a) =>
                a.symbol.toUpperCase() === normalizedAsset.toUpperCase() ||
                normalizedAsset.toUpperCase().includes(a.symbol.toUpperCase())
            );
            return {
              id: sub.id,
              planName: sub.plan,
              matchedAsset: matched || assets[0],
            };
          })
        : assets.slice(0, 4).map((a, idx) => ({
            id: `MON-${idx + 1}`,
            planName: "Market Monitor",
            matchedAsset: a,
          }));

    return baseList.map((entry) => {
      const a = entry.matchedAsset;
      const sig = getSignalFromChange(a.change);
      return {
        id: entry.id,
        assetSymbol: a.symbol,
        planName: entry.planName,
        signal: sig.signal,
        confidence: sig.confidence,
        change: a.change,
        price: a.price,
      };
    });
  })();

  const recentLedgerTrades = useMemo(
    () =>
      ledger.transactions
        .filter((tx) => tx.category === "Trade")
        .slice(0, 6),
    [ledger.transactions]
  );

  const handleQuickExecute = (signal: RealtimeSignal) => {
    const tradeAmount = Math.min(
      250,
      Math.max(50, Math.floor(ledger.walletBalance * 0.04))
    );
    if (ledger.walletBalance < 10) {
      showToast("Insufficient wallet balance to execute trade.");
      return;
    }

    const side: "buy" | "sell" =
      signal.signal === "SELL" ? "sell" : "buy";

    addTrade({
      side,
      symbol: `${signal.assetSymbol}/USD`,
      amount: tradeAmount,
      duration: "5 Minutes",
      leverage: 5,
    });

    showToast(
      `Executed ${side.toUpperCase()} 5x on ${signal.assetSymbol}/USD ($${tradeAmount})`
    );
  };

  const handleSimulatePulse = () => {
    setAssets((prev) =>
      prev.map((asset) => {
        const delta = (Math.random() - 0.45) * 0.012;
        const nextPrice = Number(
          Math.max(0.01, asset.price * (1 + delta)).toFixed(2)
        );
        const nextChange = Number((asset.change + delta * 100).toFixed(2));
        return {
          ...asset,
          price: nextPrice,
          change: nextChange,
          history: [...asset.history.slice(-14), nextPrice],
        };
      })
    );
    setLastTick(new Date().toLocaleTimeString());
    showToast("Market pulse refreshed");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1500px] mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_18px_rgba(34,211,238,0.2)]">
            <Radio size={21} />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                RealtimeTrade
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
              Subscription-linked market telemetry, live signals, and one-click trade execution.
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
            onClick={handleSimulatePulse}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <RefreshCw size={14} /> Refresh Pulse
          </button>

          <Link
            href="/subscriptions/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
          >
            <Sparkles size={14} /> New Subscription
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Subscription Exposure</span>
            <Layers size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            ${totalExposure.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Across {activeSubs.length} active strategies
          </p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Bullish Assets</span>
            <TrendingUp size={16} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 mt-2.5">
            {liveBullish}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {liveBearish} bearish · {assets.length} tracked
          </p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Signals</span>
            <Target size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            {signals.filter((s) => s.signal !== "HOLD").length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Actionable BUY / SELL alerts
          </p>
        </div>

        <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Wallet Balance</span>
            <Activity size={16} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            $
            {ledger.walletBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Available for instant execution
          </p>
        </div>
      </div>

      {/* Live Market Cards */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">
              Live Market Stream
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Prices refresh automatically every 2.5 seconds while live mode is active.
            </p>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            {assets.length} pairs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {assets.map((asset) => {
            const sparkline = buildSparklinePoints(asset.history);
            const positive = asset.change >= 0;
            return (
              <div
                key={asset.id}
                className="rounded-3xl bg-black/30 border border-white/10 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {asset.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {asset.symbol}/USD
                      </h3>
                      <p className="text-[11px] text-slate-400">{asset.name}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      positive
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {positive ? (
                      <TrendingUp size={11} />
                    ) : (
                      <TrendingDown size={11} />
                    )}
                    {positive ? "+" : ""}
                    {asset.change.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-2xl font-extrabold text-white tracking-tight">
                      $
                      {asset.price.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Live mark price
                    </p>
                  </div>
                  <div className="w-28 h-11 shrink-0">
                    <svg
                      viewBox="0 0 100 40"
                      className="w-full h-full overflow-visible"
                      preserveAspectRatio="none"
                    >
                      <polyline
                        fill="none"
                        stroke={positive ? "#34d399" : "#fb7185"}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={sparkline}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Signals + Recent Executions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Signals */}
        <div className="lg:col-span-7 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">
                Subscription-Linked Signals
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Derived from active subscription assets and live momentum.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
              Auto-Refreshed
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                  <th className="py-3 px-3">Strategy</th>
                  <th className="py-3 px-3">Pair</th>
                  <th className="py-3 px-3">Signal</th>
                  <th className="py-3 px-3">Confidence</th>
                  <th className="py-3 px-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((sig) => (
                  <tr
                    key={`${sig.id}-${sig.assetSymbol}`}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="py-3.5 px-3">
                      <p className="text-xs font-semibold text-white">
                        {sig.planName}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {sig.id}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-bold text-cyan-300">
                      {sig.assetSymbol}/USD
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          sig.signal === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : sig.signal === "SELL"
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            : "bg-slate-500/10 text-slate-300 border-slate-500/20"
                        }`}
                      >
                        {sig.signal}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cyan-400 rounded-full"
                            style={{ width: `${sig.confidence}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-cyan-300">
                          {sig.confidence}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleQuickExecute(sig)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                      >
                        <Zap size={12} />
                        {sig.signal === "SELL" ? "Sell" : "Buy"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Ledger Trades */}
        <div className="lg:col-span-5 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">
                Recent Executions
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Synced from your Trading History ledger.
              </p>
            </div>
            <Link
              href="/trading-history"
              className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
            >
              History <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentLedgerTrades.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No executions yet. Use a signal Buy/Sell button to place a Quick Trade.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentLedgerTrades.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-2xl bg-black/30 border border-white/5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-white">
                      {tx.asset} · ${tx.amount.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {tx.details}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {tx.id} · {tx.reference} · {tx.date}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1 shrink-0">
                    <CheckCircle2 size={11} /> {tx.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 size={13} className="text-cyan-400" />
              Fees synced to Transactions
            </span>
            <Link
              href="/transactions"
              className="text-cyan-400 hover:underline font-semibold"
            >
              View all
            </Link>
          </div>
        </div>
      </div>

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