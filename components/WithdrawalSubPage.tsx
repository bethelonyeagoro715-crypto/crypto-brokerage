"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpFromLine,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Wallet,
  Check,
  X,
  RefreshCw,
} from "lucide-react";
import { useLedger, WithdrawalItem, WithdrawalStatus } from "@/lib/ledgerStore";

const TABS: { label: string; href: string; status?: WithdrawalStatus }[] = [
  { label: "All Withdrawals", href: "/wallet/withdrawals" },
  { label: "New Withdrawal", href: "/wallet/withdraw" },
  { label: "Pending", href: "/wallet/withdrawals/pending", status: "Pending" },
  { label: "Approved", href: "/wallet/withdrawals/approved", status: "Approved" },
  { label: "Failed", href: "/wallet/withdrawals/failed", status: "Failed" },
];

interface Props {
  title: string;
  statusFilter?: WithdrawalStatus;
}

export default function WithdrawalSubPage({ title, statusFilter }: Props) {
  const { ledger, updateWithdrawalStatus } = useLedger();
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const rows = useMemo(() => {
    const base = statusFilter
      ? ledger.withdrawals.filter((w) => w.status === statusFilter)
      : ledger.withdrawals;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (w) =>
        w.id.toLowerCase().includes(q) ||
        w.asset.toLowerCase().includes(q) ||
        w.destination.toLowerCase().includes(q) ||
        w.status.toLowerCase().includes(q)
    );
  }, [ledger.withdrawals, statusFilter, query]);

  const handleStatusChange = (item: WithdrawalItem, next: WithdrawalStatus) => {
    updateWithdrawalStatus(item.id, next);
    showToast(`${item.id} marked as ${next}${next === "Approved" ? " (balance debited)" : ""}`);
  };

  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);
  const pendingCount = ledger.withdrawals.filter((w) => w.status === "Pending").length;

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1500px] mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400 shrink-0">
            <ArrowUpFromLine size={21} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Track every crypto withdrawal request, review pending payouts, and inspect settlement status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-[#111]/60 border border-white/10 flex items-center gap-2 text-xs">
            <Wallet size={14} className="text-cyan-400" />
            <span className="text-slate-400">Available:</span>
            <span className="font-bold text-white">
              ${ledger.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <Link
            href="/wallet/withdraw"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
          >
            <Plus size={15} /> New Withdrawal
          </Link>
        </div>
      </div>

      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 md:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => {
              const active = t.status ? t.status === statusFilter : !statusFilter;
              const badge =
                t.status === "Pending"
                  ? pendingCount
                  : t.status
                  ? ledger.withdrawals.filter((w) => w.status === t.status).length
                  : ledger.withdrawals.length;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    active
                      ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                      : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                  {t.status !== undefined || t.label === "All Withdrawals" ? (
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-white/10 text-slate-300">{badge}</span>
                  ) : null}
                </Link>
              );
            })}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, asset, address..."
              className="bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-60"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Showing</p>
            <p className="text-lg font-bold text-white mt-0.5">{rows.length}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Sum Amount</p>
            <p className="text-lg font-bold text-white mt-0.5">{totalAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Pending Queue</p>
            <p className="text-lg font-bold text-amber-400 mt-0.5">{pendingCount}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Active View</p>
            <p className="text-lg font-bold text-cyan-300 mt-0.5">{statusFilter ?? "All"}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3.5 px-4">Reference</th>
                <th className="py-3.5 px-4">Asset</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Destination</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                {statusFilter === "Pending" && <th className="py-3.5 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={statusFilter === "Pending" ? 7 : 6} className="py-12 text-center text-slate-500 text-xs">
                    No {statusFilter?.toLowerCase() || ""} withdrawals found.
                  </td>
                </tr>
              ) : (
                rows.map((w) => (
                  <tr key={w.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                    <td className="py-4 px-4 font-mono text-xs text-cyan-400">{w.id}</td>
                    <td className="py-4 px-4 font-bold text-white text-xs">{w.asset}</td>
                    <td className="py-4 px-4 font-bold text-white text-xs">
                      {w.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} {w.asset}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-slate-300 max-w-[220px] truncate">{w.destination}</td>
                    <td className="py-4 px-4 text-xs text-slate-400">{w.date}</td>
                    <td className="py-4 px-4">
                      {w.status === "Approved" ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                          <CheckCircle2 size={12} /> Approved
                        </span>
                      ) : w.status === "Pending" ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
                          <Clock size={12} /> Pending
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 inline-flex items-center gap-1">
                          <XCircle size={12} /> Failed
                        </span>
                      )}
                    </td>
                    {statusFilter === "Pending" && (
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(w, "Approved")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-black bg-emerald-400 hover:bg-emerald-300 transition"
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(w, "Failed")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 transition"
                          >
                            <X size={12} /> Fail
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/5 text-[11px] text-slate-500">
          <span>
            Synced with{" "}
            <Link href="/wallet/logs" className="text-cyan-400 hover:underline font-semibold">Funds Log</Link> and{" "}
            <Link href="/transactions" className="text-cyan-400 hover:underline font-semibold">Transactions</Link>.
          </span>
          <span className="inline-flex items-center gap-1"><RefreshCw size={12} /> Live ledger sync</span>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#11141d] border border-cyan-400/30 text-xs font-semibold text-cyan-300 shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 size={15} className="text-cyan-400" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}