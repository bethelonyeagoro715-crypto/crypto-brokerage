"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  History,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Download,
  Zap,
  Sparkles,
  Percent,
  Layers,
  Target,
} from "lucide-react";
import { useLedger, TransactionItem } from "@/lib/ledgerStore";

type SideFilter = "All" | "BUY" | "SELL";
type StatusFilter = "All" | TransactionItem["status"];
type SortKey = "newest" | "amount" | "pnl";

interface TradeView {
  id: string;
  reference: string;
  symbol: string;
  side: "BUY" | "SELL";
  leverage: number;
  duration: string;
  amount: number;
  fee: number;
  pnl: number;
  status: TransactionItem["status"];
  date: string;
  rawDetails: string;
}

function parseTradeMeta(details: string): {
  side: "BUY" | "SELL";
  leverage: number;
  duration: string;
} {
  const sideMatch = details.match(/\b(BUY|SELL)\b/i);
  const levMatch = details.match(/(\d+)\s*x/i);
  const durMatch = details.match(/\(([^)]+)\)/);
  return {
    side: sideMatch ? (sideMatch[1].toUpperCase() as "BUY" | "SELL") : "BUY",
    leverage: levMatch ? Number(levMatch[1]) : 1,
    duration: durMatch ? durMatch[1] : "5 Minutes",
  };
}

function derivePnl(amount: number, fee: number, reference: string, status: string): number {
  if (status !== "Completed" && status !== "Approved") return 0;
  const seed = reference
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const sign = seed % 4 === 0 ? -1 : 1;
  const pct = ((seed % 9) + 1) / 100; // 1% to 9%
  return Number((amount * pct * sign - fee).toFixed(2));
}

export default function TradingHistoryPage() {
  const { ledger, addTrade } = useLedger();

  const [sideFilter, setSideFilter] = useState<SideFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const tradeViews: TradeView[] = useMemo(() => {
    const feeTxs = ledger.transactions.filter((tx) => tx.category === "Fee");

    return ledger.transactions
      .filter((tx) => tx.category === "Trade")
      .map((tx) => {
        const meta = parseTradeMeta(tx.details);
        const matchedFee = feeTxs.find((f) => f.reference === tx.reference);
        const totalFee = matchedFee ? matchedFee.amount : tx.fee;
        return {
          id: tx.id,
          reference: tx.reference,
          symbol: tx.asset,
          side: meta.side,
          leverage: meta.leverage,
          duration: meta.duration,
          amount: tx.amount,
          fee: totalFee,
          pnl: derivePnl(tx.amount, totalFee, tx.reference, tx.status),
          status: tx.status,
          date: tx.date,
          rawDetails: tx.details,
        };
      });
  }, [ledger.transactions]);

  const filteredTrades = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tradeViews.filter((t) => {
      const matchesSide = sideFilter === "All" || t.side === sideFilter;
      const matchesStatus =
        statusFilter === "All" || t.status === statusFilter;
      const matchesQuery =
        !q ||
        t.symbol.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.duration.toLowerCase().includes(q);
      return matchesSide && matchesStatus && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "amount") return b.amount - a.amount;
      if (sortBy === "pnl") return b.pnl - a.pnl;
      return 0; // ledger already newest first
    });
  }, [tradeViews, sideFilter, statusFilter, query, sortBy]);

  const totalTrades = tradeViews.length;
  const totalVolume = tradeViews.reduce((s, t) => s + t.amount, 0);
  const totalFees = tradeViews.reduce((s, t) => s + t.fee, 0);
  const totalPnl = tradeViews.reduce((s, t) => s + t.pnl, 0);
  const winningTrades = tradeViews.filter((t) => t.pnl > 0).length;
  const winRate =
    totalTrades > 0 ? Math.round((winningTrades / totalTrades) * 100) : 0;

  const handleSimulateTrade = () => {
    const symbols = [
      "BTC/USD",
      "ETH/USD",
      "SOL/USD",
      "XAU/USD",
      "EUR/USD",
      "BNB/USD",
    ];
    const durations = [
      "5 Minutes",
      "15 Minutes",
      "30 Minutes",
      "1 Hour",
      "4 Hours",
    ];
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const side: "buy" | "sell" = Math.random() > 0.45 ? "buy" : "sell";
    const amount = Number((Math.floor(50 + Math.random() * 450)).toFixed(2));
    const leverage = Math.floor(2 + Math.random() * 18);
    const duration = durations[Math.floor(Math.random() * durations.length)];

    addTrade({ side, symbol, amount, duration, leverage });
    showToast(
      `Simulated ${side.toUpperCase()} ${leverage}x on ${symbol} ($${amount.toLocaleString()})`
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Trade ID",
      "Reference",
      "Symbol",
      "Side",
      "Leverage",
      "Duration",
      "Amount USD",
      "Fee USD",
      "PnL USD",
      "Status",
      "Date",
    ];
    const rows = filteredTrades.map((t) => [
      t.id,
      t.reference,
      t.symbol,
      t.side,
      `${t.leverage}x`,
      t.duration,
      t.amount,
      t.fee.toFixed(2),
      t.pnl.toFixed(2),
      t.status,
      t.date,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admerce-trading-history-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Trading history exported as CSV");
  };

  const statusBadge = (status: TransactionItem["status"]) => {
    if (status === "Completed" || status === "Approved") {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
          <CheckCircle2 size={12} /> {status}
        </span>
      );
    }
    if (status === "Pending") {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
          <Clock size={12} /> Pending
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 inline-flex items-center gap-1">
        <XCircle size={12} /> Failed
      </span>
    );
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
            <History size={21} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Trading History
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Every executed Quick Trade, leverage position, fee, and settlement across your Admerce account.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <Sparkles size={14} className="text-cyan-400" /> Open Quick Trade
          </Link>

          <button
            type="button"
            onClick={handleSimulateTrade}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
          >
            <Zap size={14} /> Simulate Trade
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Trades</span>
            <Layers size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">{totalTrades}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Across all symbols & leverage
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Volume</span>
            <DollarSign size={16} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            ${totalVolume.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Notional traded</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Fees</span>
            <Percent size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-amber-400 mt-2.5">
            ${totalFees.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Execution fees paid</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net PnL (Demo)</span>
            {totalPnl >= 0 ? (
              <TrendingUp size={16} className="text-emerald-400" />
            ) : (
              <TrendingDown size={16} className="text-rose-400" />
            )}
          </div>
          <p
            className={`text-3xl font-bold mt-2.5 ${
              totalPnl >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {totalPnl >= 0 ? "+" : "-"}$
            {Math.abs(totalPnl).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            After trading fees
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Win Rate (Demo)</span>
            <Target size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">{winRate}%</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {winningTrades} winning / {totalTrades} total
          </p>
        </motion.div>
      </div>

      {/* Filters + Table */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Side Pills */}
          <div className="flex flex-wrap gap-2">
            {(["All", "BUY", "SELL"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSideFilter(s)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                  sideFilter === s
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {s === "All" ? "All Sides" : s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as StatusFilter)
              }
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="newest">Sort: Newest</option>
              <option value="amount">Sort: Largest Amount</option>
              <option value="pnl">Sort: Highest PnL</option>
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
                placeholder="Search symbol, ref, ID..."
                className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-52"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3.5 px-4">Trade ID</th>
                <th className="py-3.5 px-4">Reference</th>
                <th className="py-3.5 px-4">Symbol</th>
                <th className="py-3.5 px-4">Side</th>
                <th className="py-3.5 px-4">Leverage / Duration</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Fee</th>
                <th className="py-3.5 px-4">PnL (Demo)</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-14 text-center text-slate-500 text-xs"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Activity size={22} className="text-slate-600" />
                      <span>
                        No trades match your filters. Place a Quick Trade or click{" "}
                        <strong className="text-cyan-400">Simulate Trade</strong>{" "}
                        above.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTrades.map((trade) => (
                  <tr
                    key={trade.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs text-cyan-400">
                      {trade.id}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                      {trade.reference}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-white">
                      {trade.symbol}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          trade.side === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {trade.side === "BUY" ? (
                          <ArrowUpRight size={12} />
                        ) : (
                          <ArrowDownRight size={12} />
                        )}
                        {trade.side}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300">
                      <span className="font-bold text-cyan-300">
                        {trade.leverage}x
                      </span>
                      <span className="text-slate-500 mx-1">·</span>
                      {trade.duration}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-white">
                      $
                      {trade.amount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">
                      ${trade.fee.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold">
                      <span
                        className={
                          trade.pnl > 0
                            ? "text-emerald-400"
                            : trade.pnl < 0
                            ? "text-rose-400"
                            : "text-slate-400"
                        }
                      >
                        {trade.pnl > 0 ? "+" : ""}
                        {trade.pnl < 0 ? "-" : ""}$
                        {Math.abs(trade.pnl).toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">
                      {trade.date}
                    </td>
                    <td className="py-3.5 px-4">{statusBadge(trade.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/5 text-[11px] text-slate-500">
          <span>
            Showing <strong className="text-slate-300">{filteredTrades.length}</strong>{" "}
            of <strong className="text-slate-300">{tradeViews.length}</strong>{" "}
            trades
          </span>
          <span>
            PnL is simulated demo telemetry · Fees are synced with{" "}
            <Link
              href="/transactions"
              className="text-cyan-400 hover:underline font-semibold"
            >
              Transactions
            </Link>
          </span>
        </div>
      </div>

      {/* Fee Ledger (matching Fee rows) */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Execution Fees Ledger
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Separate audit view of every trading fee posted to your account.
            </p>
          </div>
          <span className="text-xs font-mono text-amber-400 font-bold">
            Total: ${totalFees.toFixed(2)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3 px-4">Tx ID</th>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {ledger.transactions.filter((tx) => tx.category === "Fee").length ===
              0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-500 text-xs"
                  >
                    No execution fees recorded yet.
                  </td>
                </tr>
              ) : (
                ledger.transactions
                  .filter((tx) => tx.category === "Fee")
                  .map((tx) => (
                    <tr
                      key={tx.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-cyan-400">
                        {tx.id}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">
                        {tx.reference}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        {tx.details}
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-amber-400">
                        ${tx.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">
                        {tx.date}
                      </td>
                      <td className="py-3 px-4">{statusBadge(tx.status)}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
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