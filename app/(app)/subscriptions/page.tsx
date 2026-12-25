"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  DollarSign,
  TrendingUp,
  Percent,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  Wallet,
  BarChart3,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { useLedger, SubscriptionItem } from "@/lib/ledgerStore";

type StatusFilter = "All" | "Active" | "Completed";

function getAnnualRate(apy: string): number {
  const parsed = parseFloat(apy);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 8;
}

function getClaimableYield(sub: SubscriptionItem): number {
  if (sub.status !== "Active") return 0;
  const annualRate = getAnnualRate(sub.apy);
  const payout = sub.amount * (annualRate / 100) * 0.05;
  return Math.max(0.5, Number(payout.toFixed(2)));
}

export default function SubscriptionsHistoryPage() {
  const { ledger, addSubscriptionEarning } = useLedger();

  const [filter, setFilter] = useState<StatusFilter>("All");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const subscriptions = ledger.subscriptions;

  const totalInvested = subscriptions.reduce((s, x) => s + x.amount, 0);
  const totalEarned = subscriptions.reduce((s, x) => s + x.earned, 0);
  const activeCount = subscriptions.filter((s) => s.status === "Active").length;
  const avgApy =
    subscriptions.length > 0
      ? (
          subscriptions.reduce((s, x) => s + getAnnualRate(x.apy), 0) /
          subscriptions.length
        ).toFixed(1)
      : "0.0";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subscriptions.filter((s) => {
      const matchesFilter = filter === "All" || s.status === filter;
      const matchesQuery =
        !q ||
        s.plan.toLowerCase().includes(q) ||
        s.asset.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [subscriptions, filter, query]);

  const subLedgerTx = useMemo(
    () =>
      ledger.transactions.filter(
        (tx) => tx.category === "Subscription" || tx.category === "Earning"
      ),
    [ledger.transactions]
  );

  const handleClaimYield = (sub: SubscriptionItem) => {
    const payout = getClaimableYield(sub);
    if (payout <= 0) return;
    addSubscriptionEarning(sub.id, payout);
    showToast(`Claimed $${payout.toFixed(2)} yield from ${sub.plan}`);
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
            <Layers size={21} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Subscriptions History
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Track active yield strategies, invested capital, earned returns, and claim payouts.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/subscriptions/earnings"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <BarChart3 size={14} className="text-cyan-400" /> Earnings
          </Link>
          <Link
            href="/subscriptions/realtime"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <Sparkles size={14} className="text-cyan-400" /> RealtimeTrade
          </Link>
          <Link
            href="/subscriptions/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
          >
            <Plus size={15} /> New Subscription
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Strategies</span>
            <Layers size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            {activeCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {subscriptions.length} total subscriptions
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Invested</span>
            <Wallet size={16} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            ${totalInvested.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Allocated to yield plans
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Earned</span>
            <TrendingUp size={16} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 mt-2.5">
            +${totalEarned.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Credited to wallet balance
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average APY</span>
            <Percent size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-cyan-400 mt-2.5">
            {avgApy}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Weighted across plans
          </p>
        </motion.div>
      </div>

      {/* Filter & Cards */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["All", "Active", "Completed"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                  filter === f
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plan, asset, ID..."
              className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-60"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
              <Layers size={24} />
            </div>
            <p className="text-sm font-semibold text-white">
              No subscriptions found.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Choose a yield strategy to start earning automated returns on your crypto holdings.
            </p>
            <Link
              href="/subscriptions/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
            >
              <Plus size={14} /> New Subscription
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((sub, idx) => {
              const claimable = getClaimableYield(sub);
              const returnPct =
                sub.amount > 0 ? (sub.earned / sub.amount) * 100 : 0;

              return (
                <motion.div
                  key={sub.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-3xl bg-black/30 border border-white/10 hover:border-cyan-400/30 p-5 flex flex-col justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                          {sub.apy}
                        </span>
                        <h3 className="text-base font-bold text-white mt-2.5">
                          {sub.plan}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {sub.id} · {sub.asset} · {sub.date}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          sub.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-slate-500/10 text-slate-300 border-slate-500/20"
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-3">
                        <p className="text-[10px] text-slate-500 uppercase">
                          Invested
                        </p>
                        <p className="text-lg font-bold text-white mt-0.5">
                          ${sub.amount.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-3">
                        <p className="text-[10px] text-slate-500 uppercase">
                          Earned
                        </p>
                        <p className="text-lg font-bold text-emerald-400 mt-0.5">
                          +${sub.earned.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Return progress */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                        <span>Return Progress</span>
                        <span className="text-cyan-400 font-semibold">
                          {returnPct.toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(4, returnPct * 4))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-400">
                      {sub.status === "Active" ? (
                        <>
                          Claimable:{" "}
                          <span className="text-cyan-400 font-bold">
                            ${claimable.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        "Payouts completed"
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {sub.status === "Active" && (
                        <button
                          type="button"
                          onClick={() => handleClaimYield(sub)}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                        >
                          Claim Yield
                        </button>
                      )}
                      <Link
                        href="/subscriptions/earnings"
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300"
                        title="View earnings"
                      >
                        <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subscription & Earning Ledger */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">
              Subscription & Earning Ledger
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Synced from your account Transactions audit trail.
            </p>
          </div>
          <Link
            href="/transactions"
            className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
          >
            Open Transactions <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3 px-4">Tx ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {subLedgerTx.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-slate-500 text-xs"
                  >
                    No subscription transactions yet.
                  </td>
                </tr>
              ) : (
                subLedgerTx.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-cyan-400">
                      {tx.id}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          tx.category === "Earning"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                        }`}
                      >
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">
                      {tx.reference}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-200">
                      {tx.details}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold text-white">
                      ${tx.amount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {tx.date}
                    </td>
                    <td className="py-3 px-4">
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