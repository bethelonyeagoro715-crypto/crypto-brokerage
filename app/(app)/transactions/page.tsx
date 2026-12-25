"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useLedger, TransactionItem } from "@/lib/ledgerStore";

const CATEGORIES: ("All" | TransactionItem["category"])[] = [
  "All",
  "Deposit",
  "Withdrawal",
  "Subscription",
  "Trade",
  "Referral",
  "Fee",
];

export default function TransactionsPage() {
  const { ledger } = useLedger();
  const [category, setCategory] = useState<"All" | TransactionItem["category"]>("All");
  const [query, setQuery] = useState("");

  const rows = ledger.transactions.filter((tx) => {
    const matchCat = category === "All" || tx.category === category;
    const matchQuery =
      tx.id.toLowerCase().includes(query.toLowerCase()) ||
      tx.reference.toLowerCase().includes(query.toLowerCase()) ||
      tx.details.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-5"
    >
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete audit trail across deposits, withdrawals, subscriptions, trades, referrals, and fees.
        </p>
      </div>

      {/* Search + Category Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                category === c
                  ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ID, reference, details..."
          className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 md:w-64"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-4 px-5">Tx ID</th>
                <th className="py-4 px-5">Category</th>
                <th className="py-4 px-5">Details</th>
                <th className="py-4 px-5">Amount</th>
                <th className="py-4 px-5">Fee</th>
                <th className="py-4 px-5">Reference</th>
                <th className="py-4 px-5">Date</th>
                <th className="py-4 px-5">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 text-xs">
                    No transactions match your filter.
                  </td>
                </tr>
              ) : (
                rows.map((tx) => (
                  <tr key={tx.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                    <td className="py-4 px-5 font-mono text-xs text-cyan-400">{tx.id}</td>
                    <td className="py-4 px-5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-200">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-300 text-xs">{tx.details}</td>
                    <td className="py-4 px-5 text-white font-semibold">
                      ${tx.amount.toLocaleString()}
                      <span className="text-[11px] text-slate-500 ml-1">{tx.asset}</span>
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-xs">
                      ${tx.fee.toFixed(2)}
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-slate-400">
                      {tx.reference}
                    </td>
                    <td className="py-4 px-5 text-slate-400 text-xs">{tx.date}</td>
                    <td className="py-4 px-5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          tx.status === "Completed" || tx.status === "Approved"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : tx.status === "Pending"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}