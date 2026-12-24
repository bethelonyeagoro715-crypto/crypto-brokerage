"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { mockCryptos } from "@/lib/mockData";

const DURATIONS = [
  "1 Minute",
  "5 Minutes",
  "15 Minutes",
  "30 Minutes",
  "1 Hour",
  "4 Hours",
  "1 Day",
];

export default function QuickTrade() {
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [symbol, setSymbol] = useState(mockCryptos[0]?.symbol || "BTC");
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [leverage, setLeverage] = useState(5);
  const [notice, setNotice] = useState<string | null>(null);

  const coin =
    mockCryptos.find((c) => c.symbol === symbol) || mockCryptos[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) {
      setNotice("Enter a valid amount.");
      return;
    }
    setNotice(
      `${tab.toUpperCase()} order: $${num} on ${symbol} • ${duration} • ${leverage}x`
    );
    setAmount("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 shadow-2xl overflow-hidden h-full"
    >
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-white font-semibold text-base">Quick Trade</h3>
        <span className="text-xs text-cyan-400 font-medium">
          {coin?.symbol} · ${coin?.price.toLocaleString()}
        </span>
      </div>

      <div className="p-5">
        {/* Buy/Sell segmented control */}
        <div className="relative grid grid-cols-2 bg-black/40 border border-white/5 rounded-2xl p-1 mb-5">
          {(["buy", "sell"] as const).map((item) => {
            const active = tab === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setTab(item);
                  setNotice(null);
                }}
                className="relative z-10 py-2.5 rounded-xl text-sm font-bold capitalize"
              >
                {active && (
                  <motion.span
                    layoutId="ad-quicktrade-tab"
                    className={`absolute inset-0 rounded-xl ${
                      item === "buy"
                        ? "bg-emerald-500 text-black"
                        : "bg-rose-500 text-white"
                    }`}
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active
                      ? item === "buy"
                        ? "text-black"
                        : "text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Currency Pair / Asset
            </label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {mockCryptos.map((c) => (
                <option key={c.id} value={c.symbol} className="bg-[#111]">
                  {c.symbol}/USD — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Amount (USD)
            </label>
            <input
              type="number"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {DURATIONS.map((d) => (
                <option key={d} value={d} className="bg-[#111]">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-1">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-medium text-slate-400">
                Leverage:{" "}
                <span className="text-cyan-400 font-bold">{leverage}x</span>
              </span>
              <span className="text-[11px] text-slate-500">1x – 100x</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="ad-slider"
              style={{
                background: `linear-gradient(to right, #22d3ee ${
                  leverage
                }%, rgba(255,255,255,0.12) ${leverage}%)`,
              }}
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
              <span>0</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span>100</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="submit"
              className={`px-7 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                tab === "buy"
                  ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_18px_rgba(52,211,153,0.3)]"
                  : "bg-rose-500 hover:bg-rose-400 text-white shadow-[0_0_18px_rgba(251,113,133,0.3)]"
              }`}
            >
              {tab === "buy" ? "BUY" : "SELL"}
            </motion.button>
          </div>

          <AnimatePresence>
            {notice && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3.5 py-2.5"
              >
                {notice}
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </motion.div>
  );
}