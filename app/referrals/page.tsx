"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  DollarSign,
  Copy,
  Check,
  Share2,
  Search,
  UserPlus,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Sparkles,
  Gift,
  TrendingUp,
  Layers,
  X,
} from "lucide-react";
import { useLedger, ReferralItem } from "@/lib/ledgerStore";

const REF_CODE = "ALEX2026";
const REF_LINK = `https://admerce.app/register?ref=${REF_CODE}`;

const TIER_RATES = [
  {
    level: "Level 1",
    rate: "10%",
    desc: "Direct referrals who register and fund their account",
    color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
  },
  {
    level: "Level 2",
    rate: "5%",
    desc: "Traders invited by your direct referrals",
    color: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  {
    level: "Level 3",
    rate: "2%",
    desc: "Extended network commissions",
    color: "text-purple-400 border-purple-500/30 bg-purple-500/10",
  },
];

export default function ReferralsPage() {
  const { ledger } = useLedger();

  const [localReferrals, setLocalReferrals] = useState<ReferralItem[]>([]);

  const referrals = useMemo(
    () => [...ledger.referrals, ...localReferrals],
    [ledger.referrals, localReferrals]
  );

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [filter, setFilter] = useState<"All" | "Active" | "Pending">("All");
  const [query, setQuery] = useState("");
  const [showInvite, setShowInvite] = useState(false);

  // Simulate referral modal fields
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCommission, setNewCommission] = useState("50");

  const totalReferrals = ledger.referrals.length;
  const activeReferrals = ledger.referrals.filter((r) => r.status === "Active").length;
  const pendingReferrals = ledger.referrals.filter((r) => r.status === "Pending").length;
  const totalCommission = ledger.referrals.reduce((s, r) => s + r.commission, 0);
  const pendingCommission = ledger.referrals
    .filter((r) => r.status === "Pending")
    .reduce((s, r) => s + r.commission, 0);

  const referralTransactions = useMemo(
    () => ledger.transactions.filter((tx) => tx.category === "Referral"),
    [ledger.transactions]
  );

  const filteredReferrals = useMemo(() => {
    return ledger.referrals.filter((r) => {
      const matchesFilter = filter === "All" || r.status === filter;
      const q = query.toLowerCase();
      const matchesQuery =
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [ledger.referrals, filter, query]);

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1600);
    } catch {
      setter(true);
      setTimeout(() => setter(false), 1600);
    }
  };

  const handleAddReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const commissionNum = Number(newCommission) || 0;

    setLocalReferrals((prev) => [
      ...prev,
      {
        name: newName.trim(),
        email: newEmail.trim(),
        commission: commissionNum,
        status: commissionNum > 0 ? "Active" : "Pending",
        id: `${Date.now()}`,
        joined: new Date().toLocaleDateString(),
      },
    ]);

    setNewName("");
    setNewEmail("");
    setNewCommission("50");
    setShowInvite(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Referrals & Affiliates
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Invite traders to Admerce and earn multi-tier commission on their trading and subscription activity.
          </p>
        </div>

        <button
          onClick={() => setShowInvite(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition w-fit"
        >
          <UserPlus size={15} />
          Add / Simulate Referral
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Referrals</span>
            <Users size={16} className="text-cyan-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-3">{totalReferrals}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            {activeReferrals} active · {pendingReferrals} pending
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Commission Earned</span>
            <DollarSign size={16} className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 mt-3">
            ${totalCommission.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Paid directly to wallet balance
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Commission</span>
            <Clock size={16} className="text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-amber-400 mt-3">
            ${pendingCommission.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Unlocks once referral completes first trade
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Active Referral Code</span>
            <Gift size={16} className="text-purple-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-cyan-400 mt-3 tracking-wider">
            {REF_CODE}
          </p>
          <button
            onClick={() => copyText(REF_CODE, setCopiedCode)}
            className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-white transition"
          >
            {copiedCode ? (
              <>
                <Check size={13} className="text-emerald-400" /> Copied code
              </>
            ) : (
              <>
                <Copy size={13} /> Copy code
              </>
            )}
          </button>
        </motion.div>
      </div>

      {/* Referral Link + Commission Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Link & Share */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-cyan-500/10 via-blue-600/10 to-indigo-700/15 border border-cyan-500/20 p-6 shadow-2xl flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={14} /> Your Invite Link
            </div>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Share your unique link. When a trader signs up and deposits, you earn instant commission directly in your Admerce wallet.
            </p>
          </div>

          <div className="bg-black/50 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
            <span className="text-xs font-mono text-cyan-300 truncate flex-1">
              {REF_LINK}
            </span>
            <button
              onClick={() => copyText(REF_LINK, setCopiedLink)}
              className="px-3 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition"
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              {copiedLink ? "Copied" : "Copy"}
            </button>
          </div>

          <div>
            <p className="text-[11px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Share2 size={13} /> Quick Share
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Join me on Admerce Crypto Brokerage: ${REF_LINK}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/25 text-xs font-semibold text-emerald-300 transition"
              >
                WhatsApp
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  REF_LINK
                )}&text=${encodeURIComponent("Trade crypto on Admerce")}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/25 text-xs font-semibold text-sky-300 transition"
              >
                Telegram
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  `Trading crypto on Admerce — join with my link: ${REF_LINK}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
              >
                X / Twitter
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  "Invitation to Admerce"
                )}&body=${encodeURIComponent(
                  `Sign up here: ${REF_LINK}`
                )}`}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
              >
                Email
              </a>
            </div>
          </div>
        </div>

        {/* Commission Tiers */}
        <div className="lg:col-span-7 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Layers size={17} className="text-cyan-400" />
                3-Level Commission Structure
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Earn recurring revenue share across your entire referral network.
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 font-semibold">
              Recurring
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIER_RATES.map((tier) => (
              <div
                key={tier.level}
                className={`rounded-2xl border p-4 ${tier.color}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {tier.level}
                  </span>
                  <TrendingUp size={15} />
                </div>
                <p className="text-3xl font-extrabold text-white mt-3">
                  {tier.rate}
                </p>
                <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
                  {tier.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              Commission is credited automatically to your <strong className="text-white">Wallet Balance</strong> and logged under <strong className="text-white">Transactions</strong>.
            </span>
            <Link
              href="/transactions"
              className="text-cyan-400 font-semibold inline-flex items-center gap-1 hover:underline shrink-0"
            >
              View Transactions <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Referrals Table */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">
              Your Referred Traders
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Filter, search, and track commission status for each invitee.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Active", "Pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  filter === f
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}

            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, ID..."
                className="bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-52"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/5 text-[11px] uppercase text-slate-400">
                <th className="py-3.5 px-4">Ref ID</th>
                <th className="py-3.5 px-4">Trader</th>
                <th className="py-3.5 px-4">Joined</th>
                <th className="py-3.5 px-4">Commission</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredReferrals.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-slate-500 text-xs"
                  >
                    No referrals match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredReferrals.map((r: ReferralItem) => (
                  <tr
                    key={r.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs text-cyan-400">
                      {r.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400/30 to-blue-600/30 border border-cyan-400/30 flex items-center justify-center text-xs font-bold text-cyan-200 shrink-0">
                          {r.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {r.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">
                      {r.joined}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-emerald-400">
                      ${r.commission.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          r.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Commission Transaction Ledger (Option B integration) */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Referral Commission Ledger
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automatically synced from your full account Transactions audit trail.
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
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {referralTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-500 text-xs"
                  >
                    No referral commission transactions yet.
                  </td>
                </tr>
              ) : (
                referralTransactions.map((tx) => (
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
                        <CheckCircle2 size={12} />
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

      {/* Add / Simulate Referral Modal */}
      <AnimatePresence>
        {showInvite && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowInvite(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Add / Simulate Referral
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Creates a referral row and credits commission to Transactions & Wallet if &gt; $0.
                  </p>
                </div>
                <button
                  onClick={() => setShowInvite(false)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleAddReferral} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Trader Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Michael O."
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="michael@example.com"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Initial Commission (USD) — set 0 for Pending
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={newCommission}
                    onChange={(e) => setNewCommission(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                >
                  Save Referral
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}