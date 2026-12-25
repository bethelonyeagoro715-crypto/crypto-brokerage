"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowDownToLine,
  Wallet,
  CreditCard,
  ShieldCheck,
  Copy,
  Check,
  Clock,
  AlertTriangle,
  Sparkles,
  Building2,
} from "lucide-react";
import { mockCryptos } from "@/lib/mockData";
import { useLedger, DepositItem } from "@/lib/ledgerStore";

type DepositMethod = "crypto" | "fiat";

const networksBySymbol: Record<
  string,
  { id: string; label: string; fee: string; time: string; min: string }[]
> = {
  USDT: [
    { id: "TRC20", label: "Tether (TRC-20)", fee: "1 USDT", time: "~1-3 mins", min: "10 USDT" },
    { id: "ERC20", label: "Ethereum (ERC-20)", fee: "~5 USDT", time: "~3-5 mins", min: "20 USDT" },
    { id: "BEP20", label: "BNB Smart Chain (BEP-20)", fee: "0.5 USDT", time: "~1-2 mins", min: "10 USDT" },
  ],
  BTC: [
    { id: "BTC", label: "Bitcoin Network", fee: "Network fee", time: "~10-30 mins", min: "0.0005 BTC" },
  ],
  ETH: [
    { id: "ERC20", label: "Ethereum (ERC-20)", fee: "Network fee", time: "~2-5 mins", min: "0.01 ETH" },
  ],
  SOL: [
    { id: "SPL", label: "Solana (SPL)", fee: "< 0.01 SOL", time: "~5 secs", min: "0.1 SOL" },
  ],
};

const mockAddresses: Record<string, Record<string, string>> = {
  USDT: {
    TRC20: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
    ERC20: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    BEP20: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  },
  BTC: { BTC: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" },
  ETH: { ERC20: "0x3A9F8B2C1D4E5F60718293A4B5C6D7E8F904F10" },
  SOL: { SPL: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU" },
};

function buildQrGrid(seed: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (row: number, col: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[row + r][col + c] = edge || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
      if (inFinder) continue;
      hash = (hash * 1664525 + 1013904223) >>> 0;
      grid[r][c] = (hash & 3) !== 0;
    }
  }
  return grid;
}

export default function DepositPage() {
  const router = useRouter();
  const { ledger, addDeposit } = useLedger();

  const [method, setMethod] = useState<DepositMethod>("crypto");
  const [selectedSymbol, setSelectedSymbol] = useState("USDT");
  const [selectedNetwork, setSelectedNetwork] = useState("TRC20");
  const [copied, setCopied] = useState(false);
  const [fiatAmount, setFiatAmount] = useState("500");
  const [fiatChannel, setFiatChannel] = useState("Bank Transfer");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<DepositItem | null>(null);

  const selectedCoin = useMemo(
    () => mockCryptos.find((c) => c.symbol === selectedSymbol) || mockCryptos[0],
    [selectedSymbol]
  );

  const networks = networksBySymbol[selectedSymbol] || networksBySymbol.USDT;
  const activeNetworkObj = networks.find((n) => n.id === selectedNetwork) || networks[0];
  const depositAddress = mockAddresses[selectedSymbol]?.[activeNetworkObj.id] || mockAddresses.USDT.TRC20;
  const qrGrid = useMemo(() => buildQrGrid(depositAddress), [depositAddress]);

  const handleSelectAsset = (symbol: string) => {
    setSelectedSymbol(symbol);
    setSelectedNetwork(networksBySymbol[symbol]?.[0]?.id || "TRC20");
    setCopied(false);
    setError(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(depositAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleCryptoConfirm = () => {
    setError(null);
    const dep = addDeposit({
      asset: selectedSymbol,
      amount: selectedSymbol === "USDT" ? 100 : selectedSymbol === "BTC" ? 0.01 : 1,
      network: activeNetworkObj.label,
      status: "Pending",
    });
    setCreated(dep);
  };

  const handleFiatDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = parseFloat(fiatAmount);
    if (!num || num < 20) {
      setError("Minimum fiat deposit is $20.00.");
      return;
    }
    const dep = addDeposit({ asset: "USD", amount: num, network: fiatChannel, status: "Pending" });
    setCreated(dep);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1400px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/wallet/deposits" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">New Deposit</h1>
            <p className="text-xs text-slate-400 mt-0.5">Fund your Admerce wallet via crypto transfer or fiat channel.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-300">
            <ShieldCheck size={14} /> Instant Settlement
          </span>
          <Link href="/wallet/deposits/pending" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-xs font-bold text-amber-300 transition">
            <Clock size={14} /> Pending Queue
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <ArrowDownToLine size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Deposit Funds</h2>
              <p className="text-xs text-slate-400">Deposits enter Pending status until confirmed by compliance.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5 mb-6">
            <button
              type="button"
              onClick={() => { setMethod("crypto"); setError(null); }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                method === "crypto" ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]" : "text-slate-400 hover:text-white"
              }`}
            >
              <Wallet size={16} /> Crypto Deposit
            </button>
            <button
              type="button"
              onClick={() => { setMethod("fiat"); setError(null); }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                method === "fiat" ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]" : "text-slate-400 hover:text-white"
              }`}
            >
              <CreditCard size={16} /> Bank / Card
            </button>
          </div>

          {method === "crypto" ? (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Select Coin</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {["USDT", "BTC", "ETH", "SOL"].map((symbol) => (
                    <button
                      key={symbol}
                      type="button"
                      onClick={() => handleSelectAsset(symbol)}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                        selectedSymbol === symbol
                          ? "bg-cyan-500/10 border-cyan-500/50 text-white"
                          : "bg-white/5 border-white/5 text-slate-400 hover:border-white/15"
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">{symbol[0]}</span>
                      <span className="text-xs font-semibold">{symbol}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Deposit Network</label>
                <div className="flex flex-wrap gap-2">
                  {networks.map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setSelectedNetwork(net.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        activeNetworkObj.id === net.id
                          ? "bg-white/10 border-cyan-400/50 text-cyan-300"
                          : "bg-black/30 border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {net.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-6">
                <div className="p-3 bg-white rounded-2xl shrink-0">
                  <svg viewBox="0 0 21 21" className="w-36 h-36" role="img" aria-label="Deposit QR Code">
                    {qrGrid.map((row, r) =>
                      row.map((cell, c) =>
                        cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0a0a0a" /> : null
                      )
                    )}
                  </svg>
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Your {selectedSymbol} Deposit Address ({activeNetworkObj.id})</p>
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-3">
                      <p className="text-xs sm:text-sm font-mono text-white break-all flex-1">{depositAddress}</p>
                      <button type="button" onClick={handleCopy} className="p-2 rounded-xl bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 transition shrink-0">
                        {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-slate-500 block">Minimum Deposit</span>
                      <span className="text-white font-semibold">{activeNetworkObj.min}</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-slate-500 block">Estimated Arrival</span>
                      <span className="text-white font-semibold">{activeNetworkObj.time}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 text-xs text-amber-200/90">
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
                <p>Send only <strong>{selectedSymbol}</strong> on <strong>{activeNetworkObj.label}</strong> to this address.</p>
              </div>

              <button
                type="button"
                onClick={handleCryptoConfirm}
                className="w-full py-3.5 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-all"
              >
                I Have Sent The Funds
              </button>
            </div>
          ) : (
            <form onSubmit={handleFiatDeposit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Deposit Amount (USD)</label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {["100", "500", "1000", "5000"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { setFiatAmount(preset); setError(null); }}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        fiatAmount === preset ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      ${Number(preset).toLocaleString()}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    min={20}
                    step="any"
                    value={fiatAmount}
                    onChange={(e) => { setFiatAmount(e.target.value); setError(null); }}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pl-9 pr-4 text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Payment Channel</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { name: "Bank Transfer", desc: "Direct NGN/USD bank wire", icon: Building2 },
                    { name: "Debit / Credit Card", desc: "Visa, Mastercard, Verve", icon: CreditCard },
                  ].map((ch) => (
                    <button
                      key={ch.name}
                      type="button"
                      onClick={() => setFiatChannel(ch.name)}
                      className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                        fiatChannel === ch.name ? "bg-cyan-500/10 border-cyan-500/50" : "bg-white/5 border-white/10 hover:border-white/20"
                      }`}
                    >
                      <ch.icon size={20} className={fiatChannel === ch.name ? "text-cyan-400" : "text-slate-400"} />
                      <div>
                        <p className="text-xs font-semibold text-white">{ch.name}</p>
                        <p className="text-[11px] text-slate-400">{ch.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Deposit Amount</span>
                  <span className="text-white font-semibold">${(parseFloat(fiatAmount) || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Processing Fee</span>
                  <span className="text-emerald-400 font-semibold">$0.00</span>
                </div>
                <div className="flex justify-between font-bold text-white pt-2 border-t border-white/5">
                  <span>Total Credit</span>
                  <span className="text-cyan-400">${(parseFloat(fiatAmount) || 0).toFixed(2)}</span>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                  <AlertTriangle size={15} className="shrink-0" /><span>{error}</span>
                </div>
              )}

              <button type="submit" className="w-full py-3.5 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition-all">
                Submit Deposit for Confirmation
              </button>
            </form>
          )}
        </motion.div>

        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-2">
              <Sparkles size={14} /> Zero-Fee Crypto Deposits
            </div>
            <p className="text-sm text-white font-semibold">{selectedCoin.name} ({selectedCoin.symbol})</p>
            <p className="text-xs text-slate-400 mt-1">Live reference price: ${selectedCoin.price.toLocaleString()}</p>
          </motion.div>

          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Recent Deposits</h3>
              <Link href="/wallet/deposits" className="text-[11px] text-cyan-400 hover:underline">View All</Link>
            </div>
            <div className="space-y-2.5">
              {ledger.deposits.slice(0, 4).map((d) => (
                <div key={d.id} className="p-3 rounded-2xl bg-black/30 border border-white/5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-white">+{d.amount.toLocaleString()} {d.asset}</p>
                    <p className="text-[11px] text-slate-400">{d.network}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    d.status === "Approved" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                    d.status === "Pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                    "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  }`}>{d.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {created && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 text-center shadow-2xl">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                <Clock size={28} />
              </div>
              <h3 className="text-xl font-bold text-white">Deposit Submitted</h3>
              <p className="text-xs text-slate-400 mt-1">Your deposit is in the Pending queue.</p>
              <div className="my-5 p-4 rounded-2xl bg-black/50 border border-white/5 text-left text-xs space-y-2">
                <div className="flex justify-between"><span className="text-slate-400">Reference</span><span className="font-mono text-cyan-400">{created.id}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Amount</span><span className="text-white font-semibold">{created.amount.toLocaleString()} {created.asset}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Status</span><span className="text-amber-400 font-bold">Pending</span></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button type="button" onClick={() => router.push("/wallet/deposits/pending")} className="flex-1 py-3 rounded-xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition">Go to Pending Queue</button>
                <button type="button" onClick={() => setCreated(null)} className="flex-1 py-3 rounded-xl font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition">New Deposit</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}