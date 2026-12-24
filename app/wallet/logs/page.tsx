"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { useLedger } from "@/lib/ledgerStore";

export default function FundsLogPage() {
  const { ledger } = useLedger();
  const [filter, setFilter] = useState<"All" | "In" | "Out">("All");

  const rows = ledger.fundsLog.filter((r) =>
    filter === "All" ? true : r.direction === filter
  );

  const totalIn = ledger.fundsLog
    .filter((r) => r.direction === "In")
    .reduce((s, r) => s + r.amount, 0);
  const totalOut = ledger.fundsLog
    .filter((r) => r.direction === "Out")
    .reduce((s, r) => s + r.amount, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Funds Log</h1>
          <p className="text-xs text-slate-400 mt-1">
            Wallet cashflow ledger — every credit and debit that changes your balance.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3.5 py-2 rounded-xl text-xs font-semibold text-cyan-300">
          <Wallet size={15} />
          Balance: ${ledger.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-[#111]/60 border border-white/5 p-5">
          <p className="text-xs text-slate-400">Total Inflow</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1.5">
            +${totalIn.toLocaleString()}
          </p>
        </div>
        <div className="rounded-3xl bg-[#111]/60 border border-white/5 p-5">
          <p className="text-xs text-slate-400">Total Outflow</p>
          <p className="text-2xl font-bold text-rose-400 mt-1.5">
            -${totalOut.toLocaleString()}
          </p>
        </div>
        <div className="rounded-3xl bg-[#111]/60 border border-white/5 p-5">
          <p className="text-xs text-slate-400">Net Flow</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1.5">
            ${(totalIn - totalOut).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2">
        {(["All", "In", "Out"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
              filter === f
                ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
            }`}
          >
            {f === "All" ? "All Movements" : f === "In" ? "Money In" : "Money Out"}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-4 px-5">Reference</th>
                <th className="py-4 px-5">Direction</th>
                <th className="py-4 px-5">Description</th>
                <th className="py-4 px-5">Amount</th>
                <th className="py-4 px-5">Balance After</th>
                <th className="py-4 px-5">Date</th>
                <th className="py-4 px-5">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                  <td className="py-4 px-5 font-mono text-xs text-cyan-400">{r.id}</td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        r.direction === "In"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}
                    >
                      {r.direction === "In" ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                      {r.direction}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <p className="text-white font-semibold text-xs">{r.description}</p>
                    <p className="text-[11px] text-slate-500">{r.category}</p>
                  </td>
                  <td className={`py-4 px-5 font-bold ${r.direction === "In" ? "text-emerald-400" : "text-rose-400"}`}>
                    {r.direction === "In" ? "+" : "-"}
                    {r.amount.toLocaleString()} {r.asset}
                  </td>
                  <td className="py-4 px-5 text-slate-300 font-mono text-xs">
                    ${r.balanceAfter.toLocaleString()}
                  </td>
                  <td className="py-4 px-5 text-slate-400 text-xs">{r.date}</td>
                  <td className="py-4 px-5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}