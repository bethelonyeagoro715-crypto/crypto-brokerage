"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Clock,
  Percent,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  Lock,
  TrendingUp,
  Layers,
  Check,
} from "lucide-react";
import { useLedger, SubscriptionItem } from "@/lib/ledgerStore";

type RiskLevel = "Low" | "Medium" | "High";

interface YieldPlan {
  id: string;
  name: string;
  asset: string;
  apy: string;
  rate: number;
  min: number;
  lock: string;
  risk: RiskLevel;
  description: string;
  features: string[];
  accent: string;
}

const PLANS: YieldPlan[] = [
  {
    id: "PLAN-USDT",
    name: "USDT Stable Pool",
    asset: "USDT",
    apy: "8.2% APY",
    rate: 8.2,
    min: 100,
    lock: "Flexible",
    risk: "Low",
    description:
      "Low-volatility stablecoin yield with daily accrual and instant redemption eligibility.",
    features: ["Daily accrual", "Flexible withdrawal", "Stablecoin principal"],
    accent: "from-emerald-500/20 to-cyan-500/10 border-emerald-500/30",
  },
  {
    id: "PLAN-BTC",
    name: "BTC Yield Vault",
    asset: "BTC",
    apy: "12.5% APY",
    rate: 12.5,
    min: 500,
    lock: "30 Days",
    risk: "Medium",
    description:
      "Bitcoin-backed yield vault capturing funding rates and structured covered-call premiums.",
    features: ["BTC-backed", "30-day cycle", "Auto-compounding option"],
    accent: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
  },
  {
    id: "PLAN-ETH",
    name: "ETH Growth Strategy",
    asset: "ETH",
    apy: "10.4% APY",
    rate: 10.4,
    min: 300,
    lock: "14 Days",
    risk: "Medium",
    description:
      "Ethereum staking and liquid restaking strategy with compounding validator rewards.",
    features: ["Validator rewards", "14-day cycle", "ETH native"],
    accent: "from-indigo-500/20 to-blue-600/10 border-indigo-500/30",
  },
  {
    id: "PLAN-SOL",
    name: "SOL High-Yield",
    asset: "SOL",
    apy: "15.0% APY",
    rate: 15.0,
    min: 250,
    lock: "30 Days",
    risk: "High",
    description:
      "High-throughput Solana validator rewards plus ecosystem incentive capture.",
    features: ["High APY", "Validator + MEV", "30-day cycle"],
    accent: "from-purple-500/20 to-fuchsia-600/10 border-purple-500/30",
  },
  {
    id: "PLAN-XAU",
    name: "XAU Macro Basket",
    asset: "XAU/USD",
    apy: "9.6% APY",
    rate: 9.6,
    min: 400,
    lock: "21 Days",
    risk: "Low",
    description:
      "Gold-linked macro hedge basket designed for capital preservation during volatility.",
    features: ["Gold-linked", "21-day cycle", "Hedge profile"],
    accent: "from-yellow-500/20 to-amber-600/10 border-yellow-500/30",
  },
  {
    id: "PLAN-PERP",
    name: "Perp Funding Arb",
    asset: "USDT",
    apy: "18.4% APY",
    rate: 18.4,
    min: 1000,
    lock: "60 Days",
    risk: "High",
    description:
      "Delta-neutral perpetual funding arbitrage across top centralized exchange venues.",
    features: ["Delta-neutral", "High yield", "60-day cycle"],
    accent: "from-rose-500/20 to-red-600/10 border-rose-500/30",
  },
];

function riskBadge(risk: RiskLevel): string {
  if (risk === "Low")
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  if (risk === "Medium")
    return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return "bg-rose-500/10 text-rose-400 border-rose-500/20";
}

export default function NewSubscriptionPage() {
  const router = useRouter();
  const { ledger, addSubscription } = useLedger();

  const [selected, setSelected] = useState<YieldPlan>(PLANS[0]);
  const [amount, setAmount] = useState<string>(String(PLANS[0].min));
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<SubscriptionItem | null>(null);

  const numericAmount = Number(amount) || 0;
  const managementFee = Number((numericAmount * 0.005).toFixed(2));
  const monthlyEstimate = Number(
    ((numericAmount * (selected.rate / 100)) / 12).toFixed(2)
  );
  const yearlyEstimate = Number(
    (numericAmount * (selected.rate / 100)).toFixed(2)
  );

  const presets = Array.from(
    new Set([
      selected.min,
      selected.min * 2,
      1000,
      5000,
    ].filter((v) => v > 0))
  );

  const handleSelectPlan = (plan: YieldPlan) => {
    setSelected(plan);
    setAmount(String(plan.min));
    setError(null);
  };

  const handleMax = () => {
    const max = Math.max(0, Math.floor(ledger.walletBalance));
    setAmount(String(max));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid subscription amount.");
      return;
    }
    if (numericAmount < selected.min) {
      setError(
        `Minimum allocation for ${selected.name} is $${selected.min}.`
      );
      return;
    }
    if (numericAmount > ledger.walletBalance) {
      setError(
        `Insufficient wallet balance. Available: $${ledger.walletBalance.toLocaleString(
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        )}.`
      );
      return;
    }

    const sub = addSubscription({
      plan: selected.name,
      asset: selected.asset,
      amount: numericAmount,
      apy: selected.apy,
    });

    setCreated(sub);
  };

  const resetForm = () => {
    setCreated(null);
    setAmount(String(selected.min));
    setError(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/subscriptions"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
            aria-label="Back to Subscriptions"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              New Subscription
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Allocate wallet capital into a managed yield strategy.
            </p>
          </div>
        </div>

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
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Plans Grid (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Select Yield Strategy
            </h2>
            <span className="text-[11px] text-slate-400">
              {PLANS.length} strategies available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PLANS.map((plan) => {
              const active = selected.id === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`text-left p-5 rounded-3xl border transition-all flex flex-col justify-between gap-3 ${
                    active
                      ? "bg-gradient-to-br " +
                        plan.accent +
                        " shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                      : "bg-[#111]/60 border-white/5 hover:border-white/15"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-extrabold text-cyan-300">
                        {plan.apy}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${riskBadge(
                          plan.risk
                        )}`}
                      >
                        {plan.risk} Risk
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-2">
                      {plan.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Asset: <span className="text-slate-200 font-semibold">{plan.asset}</span> · Min: ${plan.min} · {plan.lock}
                    </p>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {plan.features.map((f) => (
                      <span
                        key={f}
                        className="px-2 py-0.5 rounded-lg bg-black/30 border border-white/10 text-[10px] text-slate-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px]">
                    <span className="text-slate-400">
                      {active ? "Selected plan" : "Click to select"}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        active
                          ? "bg-cyan-400 text-black"
                          : "bg-white/5 border border-white/10 text-transparent"
                      }`}
                    >
                      <Check size={12} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Allocation Panel (5 cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-5 sticky top-20">
            <div>
              <h2 className="text-lg font-bold text-white">
                Allocation Summary
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Confirm amount and projected yield before activating.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Selected Plan</span>
                <span className="text-white font-semibold">{selected.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Asset / APY</span>
                <span className="text-cyan-300 font-semibold">
                  {selected.asset} · {selected.apy}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Lock Period</span>
                <span className="text-white font-semibold inline-flex items-center gap-1">
                  <Clock size={12} /> {selected.lock}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Minimum</span>
                <span className="text-white font-semibold">${selected.min}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-slate-400">
                  Allocation Amount (USD)
                </label>
                <span className="text-[11px] text-slate-400">
                  Min ${selected.min}
                </span>
              </div>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-xl font-bold text-white focus:outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap gap-2 mt-2.5">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setAmount(String(p));
                      setError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300"
                  >
                    ${p.toLocaleString()}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleMax}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-[11px] font-semibold text-cyan-300"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Projection breakdown */}
            <div className="rounded-2xl bg-black/40 border border-white/5 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Allocation (debited)</span>
                <span className="text-white font-semibold">
                  ${numericAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Platform fee (0.5%)</span>
                <span className="text-amber-400 font-semibold">
                  ${managementFee.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Est. Monthly Yield</span>
                <span className="text-emerald-400 font-semibold">
                  +${monthlyEstimate.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/5 text-white font-bold">
                <span>Est. Yearly Yield</span>
                <span className="text-cyan-400">
                  +${yearlyEstimate.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-[11px] text-slate-400 bg-cyan-500/5 border border-cyan-500/15 rounded-2xl p-3">
              <ShieldCheck size={15} className="text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Yield projections are estimates based on the selected plan APY. Actual payouts depend on market conditions and strategy performance.
              </span>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)] transition"
            >
              Confirm Subscription
            </button>
          </div>
        </div>
      </form>

      {/* Success Modal */}
      <AnimatePresence>
        {created && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 text-center shadow-2xl"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                <CheckCircle2 size={28} />
              </div>
              <h3 className="text-xl font-bold text-white">
                Subscription Activated
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Your capital has been allocated and yield accrual is now active.
              </p>

              <div className="my-5 p-4 rounded-2xl bg-black/50 border border-white/5 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="font-mono text-cyan-400">{created.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Plan</span>
                  <span className="text-white font-semibold">{created.plan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount</span>
                  <span className="text-white font-semibold">
                    ${created.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">APY</span>
                  <span className="text-cyan-300 font-semibold">{created.apy}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => router.push("/subscriptions")}
                  className="flex-1 py-3 rounded-xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                >
                  View Subscriptions
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 rounded-xl font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  Subscribe Another
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}