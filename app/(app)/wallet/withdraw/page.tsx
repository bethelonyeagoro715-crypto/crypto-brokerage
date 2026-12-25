"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpFromLine,
  Wallet,
  Building2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  Lock,
  Layers,
  ArrowUpRight,
  BadgeCheck,
} from "lucide-react";
import { useLedger, WithdrawalItem } from "@/lib/ledgerStore";

type WithdrawMethod = "crypto" | "bank";

const mockCryptos = [
  { symbol: "USDT", price: 1 },
  { symbol: "BTC", price: 0 },
  { symbol: "ETH", price: 0 },
  { symbol: "SOL", price: 0 },
];

const networksBySymbol: Record<
  string,
  { id: string; label: string; fee: number; time: string; min: number }
> = {
  USDT: { id: "TRC20", label: "Tether (TRC-20)", fee: 1, time: "~1-3 mins", min: 20 },
  BTC: { id: "BTC", label: "Bitcoin Network", fee: 0.0002, time: "~10-30 mins", min: 0.001 },
  ETH: { id: "ERC20", label: "Ethereum (ERC-20)", fee: 0.0025, time: "~2-5 mins", min: 0.01 },
  SOL: { id: "SPL", label: "Solana (SPL)", fee: 0.01, time: "~5 secs", min: 0.1 },
};

export default function NewWithdrawalPage() {
  const router = useRouter();
  const { ledger, addWithdrawal } = useLedger();

  const [method, setMethod] = useState<WithdrawMethod>("crypto");
  const [selectedSymbol, setSelectedSymbol] = useState("USDT");
  const [address, setAddress] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<WithdrawalItem | null>(null);

  const selectedCoin = useMemo(
    () => mockCryptos.find((c) => c.symbol === selectedSymbol) || mockCryptos[0],
    [selectedSymbol]
  );

  const feeInfo = networksBySymbol[selectedSymbol] || networksBySymbol.USDT;

  const numericAmount = Number(amount) || 0;
  const numericFee = method === "crypto" ? feeInfo.fee : numericAmount * 0.005;
  const receiveAmount = Math.max(0, numericAmount - numericFee);
  const usdValue = numericAmount * (selectedCoin?.price || 1);

  const handleMax = () => {
    const max = Math.max(0, Math.floor(ledger.walletBalance));
    setAmount(String(max));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid withdrawal amount.");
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
    if (method === "crypto" && address.trim().length < 10) {
      setError("Enter a valid destination wallet address.");
      return;
    }
    if (method === "bank") {
      if (!bankName.trim() || accountNumber.trim().length !== 10 || !accountName.trim()) {
        setError("Complete bank name, 10-digit account number, and account name.");
        return;
      }
    }
    if (twoFactorCode.trim().length !== 6 || !/^\d+$/.test(twoFactorCode.trim())) {
      setError("Enter your 6-digit 2FA / authenticator code.");
      return;
    }

    const destination =
      method === "crypto"
        ? address.trim()
        : `${bankName.trim()} ••••${accountNumber.slice(-4)}`;

    const wd = addWithdrawal({
      asset: method === "crypto" ? selectedSymbol : "USD",
      amount: numericAmount,
      destination,
      status: "Pending",
    });

    setCreated(wd);
  };

  const resetForm = () => {
    setCreated(null);
    setAmount("");
    setTwoFactorCode("");
    setError(null);
  };

  const copyAddress = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/wallet/withdrawals"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
            aria-label="Back to Withdrawals"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              New Withdrawal
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Submit a crypto or bank withdrawal request for compliance review.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-4 py-2.5 rounded-2xl bg-[#111]/60 border border-white/10 flex items-center gap-2 text-xs">
            <Wallet size={15} className="text-cyan-400" />
            <span className="text-slate-400">Balance:</span>
            <span className="font-bold text-white">
              $
              {ledger.walletBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <Link
            href="/wallet/withdrawals/pending"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-xs font-bold text-amber-300 transition"
          >
            <Clock size={14} /> Pending Queue
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400">
              <ArrowUpFromLine size={21} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Withdrawal Details
              </h2>
              <p className="text-xs text-slate-400">
                All requests enter Pending status until verified.
              </p>
            </div>
          </div>

          {/* Method Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5 mb-6">
            <button
              type="button"
              onClick={() => {
                setMethod("crypto");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                method === "crypto"
                  ? "bg-cyan-400 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Wallet size={15} /> Crypto Wallet
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod("bank");
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                method === "bank"
                  ? "bg-cyan-400 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Building2 size={15} /> Bank Transfer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Asset Selector (Crypto) */}
            {method === "crypto" && (
              <div>
                <label className="block text-xs text-slate-400 mb-2">
                  Select Asset
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {["USDT", "BTC", "ETH", "SOL"].map((symbol) => (
                    <button
                      key={symbol}
                      type="button"
                      onClick={() => {
                        setSelectedSymbol(symbol);
                        setError(null);
                      }}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                        selectedSymbol === symbol
                          ? "bg-cyan-500/10 border-cyan-400/50 text-white"
                          : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                        {symbol[0]}
                      </span>
                      <span className="text-xs font-bold">{symbol}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Destination Fields */}
            {method === "crypto" ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Destination Wallet Address
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        setError(null);
                      }}
                      placeholder={`Enter ${selectedSymbol} wallet address`}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 pl-4 pr-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                    />
                    <button
                      type="button"
                      onClick={copyAddress}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
                      aria-label="Copy address"
                    >
                      {copied ? (
                        <Check size={16} className="text-emerald-400" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Network
                  </label>
                  <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white">
                    <span className="font-semibold">{feeInfo.label}</span>
                    <span className="text-slate-400">
                      Est. time: {feeInfo.time}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. GTBank, Zenith, Access"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Account Number (10 digits)
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={accountNumber}
                      onChange={(e) =>
                        setAccountNumber(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0123456789"
                      className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 px-4 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Account Name
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Full legal name"
                      className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 px-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Amount */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-slate-400">
                  Amount ({method === "crypto" ? selectedSymbol : "USD"})
                </label>
                <span className="text-[11px] text-slate-400">
                  Available:{" "}
                  <span className="text-white font-bold">
                    $
                    {ledger.walletBalance.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="0.00"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-3.5 pl-4 pr-20 text-lg font-bold text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleMax}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition"
                >
                  MAX
                </button>
              </div>
              {method === "crypto" && numericAmount > 0 && (
                <p className="text-[11px] text-slate-400 mt-1.5">
                  ≈ $
                  {usdValue.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}{" "}
                  USD
                </p>
              )}
            </div>

            {/* Fee Breakdown */}
            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Network / Processing Fee</span>
                <span className="text-white font-semibold">
                  {method === "crypto"
                    ? `${numericFee} ${selectedSymbol}`
                    : `$${numericFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-white pt-2 border-t border-white/5">
                <span>You Will Receive</span>
                <span className="text-cyan-400">
                  {method === "crypto"
                    ? `${receiveAmount.toFixed(4)} ${selectedSymbol}`
                    : `$${receiveAmount.toFixed(2)}`}
                </span>
              </div>
            </div>

            {/* 2FA */}
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">
                Authenticator / 2FA Code (6 digits)
              </label>
              <input
                type="text"
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => {
                  setTwoFactorCode(e.target.value.replace(/\D/g, ""));
                  setError(null);
                }}
                placeholder="000000"
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 px-4 text-sm tracking-[0.4em] text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            {/* Warning */}
            <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 text-xs text-amber-200/90">
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
              <p>
                Double-check your destination details. Crypto transfers sent to the wrong address or network cannot be reversed.
              </p>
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
              Submit Withdrawal Request
            </button>
          </form>
        </motion.div>

        {/* Right Sidebar (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Limits & Info */}
          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers size={15} className="text-cyan-400" /> Withdrawal Limits
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Tier 0 Daily Limit</span>
                <span className="text-white font-semibold">$0 / day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tier 1 Daily Limit</span>
                <span className="text-white font-semibold">$5,000 / day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tier 2 Daily Limit</span>
                <span className="text-cyan-400 font-semibold">$50,000 / day</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tier 3 Daily Limit</span>
                <span className="text-emerald-400 font-semibold">Unlimited</span>
              </div>
            </div>
            <Link
              href="/kyc"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline pt-1"
            >
              Upgrade KYC Tier <ArrowUpRight size={13} />
            </Link>
          </div>

          {/* Security Card */}
          <div className="rounded-3xl bg-gradient-to-br from-cyan-500/10 via-blue-600/10 to-indigo-700/15 border border-cyan-500/20 p-6 shadow-2xl space-y-3">
            <div className="flex items-center gap-2.5 text-cyan-400">
              <ShieldCheck size={18} />
              <h3 className="text-sm font-bold text-white">
                Secured Withdrawal Flow
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <Lock size={13} className="text-cyan-400 mt-0.5 shrink-0" />
                2FA verification required before submission
              </li>
              <li className="flex items-start gap-2">
                <Clock size={13} className="text-cyan-400 mt-0.5 shrink-0" />
                Requests enter Pending status for manual compliance approval
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck size={13} className="text-cyan-400 mt-0.5 shrink-0" />
                Approved payouts debit wallet & update Funds Log + Transactions
              </li>
            </ul>
            <Link
              href="/wallet/withdrawals/pending"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline pt-1"
            >
              Manage Pending Queue <ArrowUpRight size={13} />
            </Link>
          </div>

          {/* Recent Withdrawals */}
          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Recent Withdrawals
              </h3>
              <Link
                href="/wallet/withdrawals"
                className="text-[11px] text-cyan-400 hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="space-y-2.5">
              {ledger.withdrawals.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-black/30 border border-white/5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">
                      {item.amount.toLocaleString()} {item.asset}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono truncate">
                      {item.destination}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      item.status === "Approved"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : item.status === "Pending"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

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
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                <Clock size={28} />
              </div>
              <h3 className="text-xl font-bold text-white">
                Withdrawal Submitted
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Your request is now in the Pending queue for review. You can approve or simulate processing from the Pending page.
              </p>

              <div className="my-5 p-4 rounded-2xl bg-black/50 border border-white/5 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="font-mono text-cyan-400">{created.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount</span>
                  <span className="text-white font-semibold">
                    {created.amount.toLocaleString()} {created.asset}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Destination</span>
                  <span className="font-mono text-slate-200 truncate max-w-[200px]">
                    {created.destination}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className="text-amber-400 font-bold">Pending</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => router.push("/wallet/withdrawals/pending")}
                  className="flex-1 py-3 rounded-xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                >
                  Go to Pending Queue
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 rounded-xl font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  New Withdrawal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}