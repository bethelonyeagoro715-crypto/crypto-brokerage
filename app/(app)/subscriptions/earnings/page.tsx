"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  DollarSign,
  Percent,
  Wallet,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  Layers,
  RefreshCw,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import { useLedger, SubscriptionItem } from "@/lib/ledgerStore";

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

export default function SubscriptionEarningsPage() {
  const { ledger, addSubscriptionEarning } = useLedger();
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const subscriptions = ledger.subscriptions;
  const activeSubs = subscriptions.filter((s) => s.status === "Active");

  const totalInvested = subscriptions.reduce((s, x) => s + x.amount, 0);
  const totalEarned = subscriptions.reduce((s, x) => s + x.earned, 0);
  const totalClaimable = activeSubs.reduce(
    (s, sub) => s + getClaimableYield(sub),
    0
  );

  const weightedApy =
    totalInvested > 0
      ? subscriptions.reduce(
          (s, sub) => s + sub.amount * getAnnualRate(sub.apy),
          0
        ) / totalInvested
      : 0;

  const projectedMonthly = (totalInvested * (weightedApy / 100)) / 12;
  const projectedYearly = totalInvested * (weightedApy / 100);

  const earningTransactions = useMemo(
    () => ledger.transactions.filter((tx) => tx.category === "Earning"),
    [ledger.transactions]
  );

  const handleClaim = (sub: SubscriptionItem) => {
    const payout = getClaimableYield(sub);
    if (payout <= 0) return;
    addSubscriptionEarning(sub.id, payout);
    showToast(`Claimed $${payout.toFixed(2)} from ${sub.plan}`);
  };

  const handleClaimAllSafe = () => {
    const firstActive = activeSubs.find((s) => getClaimableYield(s) > 0);
    if (!firstActive) {
      showToast("No claimable yield available right now.");
      return;
    }
    const payout = getClaimableYield(firstActive);
    addSubscriptionEarning(firstActive.id, payout);
    showToast(
      `Claimed $${payout.toFixed(2)} from ${firstActive.plan}. Claim remaining plans individually.`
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
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_18px_rgba(52,211,153,0.2)]">
            <TrendingUp size={21} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Subscription Earnings
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Realized yield, claimable payouts, and projection telemetry across your yield plans.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/subscriptions"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
          >
            <Layers size={14} className="text-cyan-400" /> Subscriptions
          </Link>
          <Link
            href="/subscriptions/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
          >
            <Sparkles size={14} /> New Subscription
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
            <span>Total Earned</span>
            <DollarSign size={16} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 mt-2.5">
            +${totalEarned.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Lifetime subscription yield
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Next Claimable</span>
            <Clock size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-cyan-400 mt-2.5">
            ${totalClaimable.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Across {activeSubs.length} active strategies
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Weighted APY</span>
            <Percent size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            {weightedApy.toFixed(1)}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Blended across plans
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Invested</span>
            <Wallet size={16} className="text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2.5">
            ${totalInvested.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Capital allocated
          </p>
        </motion.div>
      </div>

      {/* Claimable Cards */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Claimable Yield per Strategy
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Claim accrued payouts directly into your wallet balance.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClaimAllSafe}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.25)] transition w-fit"
          >
            <RefreshCw size={14} /> Claim Next Yield
          </button>
        </div>

        {activeSubs.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
              <TrendingUp size={24} />
            </div>
            <p className="text-sm font-semibold text-white">
              No active strategies yet.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Activate a subscription plan to start accruing yield.
            </p>
            <Link
              href="/subscriptions/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
            >
              Browse Plans
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeSubs.map((sub) => {
              const claimable = getClaimableYield(sub);
              return (
                <div
                  key={sub.id}
                  className="rounded-3xl bg-black/30 border border-white/10 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-white">
                          {sub.plan}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {sub.id} · {sub.asset} · {sub.apy}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Active
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                      <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                        <p className="text-slate-500">Invested</p>
                        <p className="text-white font-bold text-sm mt-0.5">
                          ${sub.amount.toLocaleString()}
                        </p>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                        <p className="text-slate-500">Earned</p>
                        <p className="text-emerald-400 font-bold text-sm mt-0.5">
                          +${sub.earned.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between text-xs">
                      <span className="text-slate-300">Claimable now</span>
                      <span className="text-cyan-300 font-extrabold text-sm">
                        ${claimable.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/5">
                    <Link
                      href="/subscriptions"
                      className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"
                    >
                      Details <ArrowUpRight size={12} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleClaim(sub)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                    >
                      Claim ${claimable.toFixed(2)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Projection + Payout Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Projection Breakdown (4 cols) */}
        <div className="lg:col-span-4 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 size={16} className="text-cyan-400" /> Yield Projection
            </h3>
            <span className="text-[11px] text-slate-500">Blended APY</span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex justify-between items-center">
              <span className="text-xs text-slate-400">Daily Estimate</span>
              <span className="text-sm font-bold text-white">
                +${(projectedMonthly / 30).toFixed(2)}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex justify-between items-center">
              <span className="text-xs text-slate-400">Monthly Estimate</span>
              <span className="text-sm font-bold text-emerald-400">
                +${projectedMonthly.toFixed(2)}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex justify-between items-center">
              <span className="text-xs text-slate-400">Yearly Estimate</span>
              <span className="text-sm font-bold text-cyan-400">
                +${projectedYearly.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-[11px] text-amber-200/80 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3">
            <AlertTriangle size={15} className="text-amber-400 shrink-0 mt-0.5" />
            <span>
              Projections assume constant APY and principal; payouts vary with market conditions.
            </span>
          </div>
        </div>

        {/* Earning Ledger (8 cols) */}
        <div className="lg:col-span-8 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">
                Earning Payout Ledger
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Each claimed payout is posted to Funds Log and Transactions.
              </p>
            </div>
            <Link
              href="/wallet/logs"
              className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
            >
              Funds Log <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                  <th className="py-3 px-4">Tx ID</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Payout</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {earningTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-500 text-xs"
                    >
                      No earning payouts claimed yet. Click “Claim Yield” above.
                    </td>
                  </tr>
                ) : (
                  earningTransactions.map((tx) => (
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
                      <td className="py-3 px-4 text-xs text-slate-200">
                        {tx.details}
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-emerald-400">
                        +${tx.amount.toFixed(2)}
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
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#11141d] border border-emerald-400/30 text-xs font-semibold text-emerald-300 shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 size={15} className="text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}