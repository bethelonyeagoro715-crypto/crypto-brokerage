"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  BadgeCheck,
  Wallet,
  Users,
  Layers,
  Copy,
  TrendingUp,
  Save,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  Clock,
  AlertCircle,
  Edit3,
} from "lucide-react";
import { useLedger } from "@/lib/ledgerStore";

interface ProfileSettingsState {
  displayName: string;
  email: string;
  phone: string;
  country: string;
  bio: string;
  language: string;
  currency: string;
  timezone: string;
  twoFactorEnabled: boolean;
  emailNotifications: boolean;
  tradeAlerts: boolean;
  depositAlerts: boolean;
  withdrawalAlerts: boolean;
  marketingEmails: boolean;
  wallets: { id: string; label: string; address: string; network: string; primary: boolean }[];
}

interface KycSnapshot {
  status: "Unverified" | "Pending Review" | "Verified";
  tier: 0 | 1 | 2 | 3;
  fullName: string;
  nationality: string;
  occupation: string;
}

interface CopySnapshot {
  positions: { id: string; expertId: string; expertName: string; allocated: number; status: string }[];
}

const SETTINGS_KEY = "admerce_settings_v1";
const SETTINGS_EVENT = "admerce-settings";
const KYC_KEY = "admerce_kyc_v1";
const KYC_EVENT = "admerce-kyc";
const COPY_KEY = "admerce_copy_trading_v1";
const COPY_EVENT = "admerce-copy-trading";

const defaultProfileSettings: ProfileSettingsState = {
  displayName: "Alex Trader",
  email: "alex@admerce.app",
  phone: "+234 800 000 0000",
  country: "Nigeria",
  bio: "Crypto swing trader focused on BTC/ETH majors and yield subscriptions.",
  language: "English",
  currency: "USD",
  timezone: "UTC+1 (West Africa Time)",
  twoFactorEnabled: false,
  emailNotifications: true,
  tradeAlerts: true,
  depositAlerts: true,
  withdrawalAlerts: true,
  marketingEmails: false,
  wallets: [],
};

const defaultKycSnapshot: KycSnapshot = {
  status: "Unverified",
  tier: 0,
  fullName: "",
  nationality: "",
  occupation: "",
};

const defaultCopySnapshot: CopySnapshot = {
  positions: [],
};

function normalizeSettings(raw: Partial<ProfileSettingsState> | null): ProfileSettingsState {
  if (!raw) return defaultProfileSettings;
  return {
    ...defaultProfileSettings,
    ...raw,
    displayName:
      typeof raw.displayName === "string" ? raw.displayName : defaultProfileSettings.displayName,
    email: typeof raw.email === "string" ? raw.email : defaultProfileSettings.email,
    phone: typeof raw.phone === "string" ? raw.phone : defaultProfileSettings.phone,
    country: typeof raw.country === "string" ? raw.country : defaultProfileSettings.country,
    bio: typeof raw.bio === "string" ? raw.bio : defaultProfileSettings.bio,
    wallets: Array.isArray(raw.wallets) ? raw.wallets : [],
  };
}

function normalizeKyc(raw: Partial<KycSnapshot> | null): KycSnapshot {
  if (!raw) return defaultKycSnapshot;
  return {
    status:
      raw.status === "Pending Review" || raw.status === "Verified"
        ? raw.status
        : "Unverified",
    tier:
      raw.tier === 1 || raw.tier === 2 || raw.tier === 3 ? raw.tier : 0,
    fullName: typeof raw.fullName === "string" ? raw.fullName : "",
    nationality: typeof raw.nationality === "string" ? raw.nationality : "",
    occupation: typeof raw.occupation === "string" ? raw.occupation : "",
  };
}

function normalizeCopy(raw: Partial<CopySnapshot> | null): CopySnapshot {
  if (!raw) return defaultCopySnapshot;
  return {
    positions: Array.isArray(raw.positions) ? raw.positions : [],
  };
}

let cachedSettingsRaw: string | null = null;
let cachedSettings: ProfileSettingsState = defaultProfileSettings;

function getSettingsSnapshot(): ProfileSettingsState {
  if (typeof window === "undefined") return defaultProfileSettings;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw !== cachedSettingsRaw) {
      cachedSettingsRaw = raw;
      cachedSettings = raw
        ? normalizeSettings(JSON.parse(raw) as Partial<ProfileSettingsState>)
        : defaultProfileSettings;
    }
    return cachedSettings;
  } catch {
    return defaultProfileSettings;
  }
}

function getSettingsServerSnapshot(): ProfileSettingsState {
  return defaultProfileSettings;
}

function subscribeSettings(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(SETTINGS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SETTINGS_EVENT, cb);
  };
}

function saveSettings(next: ProfileSettingsState): void {
  if (typeof window === "undefined") return;
  const merged = { ...defaultProfileSettings, ...cachedSettings, ...next };
  cachedSettingsRaw = JSON.stringify(merged);
  cachedSettings = merged;
  window.localStorage.setItem(SETTINGS_KEY, cachedSettingsRaw);
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

let cachedKycRaw: string | null = null;
let cachedKyc: KycSnapshot = defaultKycSnapshot;

function getKycSnapshot(): KycSnapshot {
  if (typeof window === "undefined") return defaultKycSnapshot;
  try {
    const raw = window.localStorage.getItem(KYC_KEY);
    if (raw !== cachedKycRaw) {
      cachedKycRaw = raw;
      cachedKyc = raw
        ? normalizeKyc(JSON.parse(raw) as Partial<KycSnapshot>)
        : defaultKycSnapshot;
    }
    return cachedKyc;
  } catch {
    return defaultKycSnapshot;
  }
}

function getKycServerSnapshot(): KycSnapshot {
  return defaultKycSnapshot;
}

function subscribeKyc(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(KYC_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(KYC_EVENT, cb);
  };
}

let cachedCopyRaw: string | null = null;
let cachedCopy: CopySnapshot = defaultCopySnapshot;

function getCopySnapshot(): CopySnapshot {
  if (typeof window === "undefined") return defaultCopySnapshot;
  try {
    const raw = window.localStorage.getItem(COPY_KEY);
    if (raw !== cachedCopyRaw) {
      cachedCopyRaw = raw;
      cachedCopy = raw
        ? normalizeCopy(JSON.parse(raw) as Partial<CopySnapshot>)
        : defaultCopySnapshot;
    }
    return cachedCopy;
  } catch {
    return defaultCopySnapshot;
  }
}

function getCopyServerSnapshot(): CopySnapshot {
  return defaultCopySnapshot;
}

function subscribeCopy(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(COPY_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(COPY_EVENT, cb);
  };
}

export default function ProfilePage() {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );
  const kyc = useSyncExternalStore(
    subscribeKyc,
    getKycSnapshot,
    getKycServerSnapshot
  );
  const copyState = useSyncExternalStore(
    subscribeCopy,
    getCopySnapshot,
    getCopyServerSnapshot
  );
  const { ledger } = useLedger();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(settings.displayName);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [country, setCountry] = useState(settings.country);
  const [bio, setBio] = useState(settings.bio);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const startEditing = () => {
    setDisplayName(settings.displayName);
    setEmail(settings.email);
    setPhone(settings.phone);
    setCountry(settings.country);
    setBio(settings.bio);
    setError(null);
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    saveSettings({
      ...settings,
      displayName: displayName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      country: country.trim(),
      bio: bio.trim(),
    });

    setEditing(false);
    showToast("Profile updated successfully");
  };

  const initial = (settings.displayName || "A").slice(0, 1).toUpperCase();
  const activeSubs = ledger.subscriptions.filter((s) => s.status === "Active").length;
  const activeCopies = copyState.positions.filter((p) => p.status === "Active").length;
  const totalCommission = ledger.referrals.reduce((s, r) => s + r.commission, 0);

  const tierLabel =
    kyc.tier === 3
      ? "Tier 3 · Institutional"
      : kyc.tier === 2
      ? "Tier 2 · Standard"
      : kyc.tier === 1
      ? "Tier 1 · Basic"
      : "Tier 0 · Unverified";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Cover + Identity Card */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-cyan-500/20 via-blue-600/15 to-indigo-700/20 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.25),transparent_55%)]" />
        </div>

        <div className="px-6 md:px-8 pb-6 -mt-10 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 border-4 border-[#11141d] flex items-center justify-center text-black font-extrabold text-3xl shadow-2xl shrink-0">
              {initial}
            </div>
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  {settings.displayName}
                </h1>
                {kyc.status === "Verified" && (
                  <BadgeCheck size={20} className="text-cyan-400" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {settings.email} · {settings.country || "Global"}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
                {settings.bio || "No trading bio added yet."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                kyc.status === "Verified"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : kyc.status === "Pending Review"
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  : "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
              }`}
            >
              <ShieldCheck size={12} className="inline mr-1.5 -mt-0.5" />
              {kyc.status} · {tierLabel}
            </span>

            <Link
              href="/kyc"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
            >
              KYC Center <ArrowUpRight size={13} />
            </Link>

            {!editing ? (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
              >
                <Edit3 size={14} /> Edit Profile
              </button>
            ) : (
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition"
              >
                Account Settings
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Quick Account Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Wallet Balance</span>
            <Wallet size={16} className="text-cyan-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2.5">
            $
            {ledger.walletBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <Link
            href="/wallet/logs"
            className="text-[11px] text-cyan-400 hover:underline mt-1 inline-flex items-center gap-1"
          >
            Funds Log <ArrowUpRight size={11} />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Subscriptions</span>
            <Layers size={16} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2.5">{activeSubs}</p>
          <Link
            href="/subscriptions"
            className="text-[11px] text-cyan-400 hover:underline mt-1 inline-flex items-center gap-1"
          >
            View Subscriptions <ArrowUpRight size={11} />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Copying Experts</span>
            <Copy size={16} className="text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2.5">{activeCopies}</p>
          <Link
            href="/copy-experts"
            className="text-[11px] text-cyan-400 hover:underline mt-1 inline-flex items-center gap-1"
          >
            Copy Trading <ArrowUpRight size={11} />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Referral Commission</span>
            <Users size={16} className="text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2.5">
            ${totalCommission.toFixed(2)}
          </p>
          <Link
            href="/referrals"
            className="text-[11px] text-cyan-400 hover:underline mt-1 inline-flex items-center gap-1"
          >
            Referrals <ArrowUpRight size={11} />
          </Link>
        </motion.div>
      </div>

      {/* Main Grid: Profile Details + KYC & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Profile Form / Details */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl"
        >
          {editing ? (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Edit Profile
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Changes sync with your Account Settings.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Display Name
                  </label>
                  <div className="relative">
                    <User
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Country
                  </label>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Trading Bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                >
                  <Save size={14} /> Save Profile
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Personal Information
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your core account and profile details.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                    Display Name
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {settings.displayName}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-white mt-1 break-all">
                    {settings.email}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                    Phone
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {settings.phone || "—"}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                    Country
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {settings.country || "—"}
                  </p>
                </div>

                <div className="sm:col-span-2 p-4 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">
                    Trading Bio
                  </p>
                  <p className="text-sm text-slate-200 mt-1 leading-relaxed">
                    {settings.bio || "No trading bio added yet."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5">
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
                  <p className="text-[10px] text-slate-500 uppercase">
                    Language
                  </p>
                  <p className="text-xs font-semibold text-white mt-1">
                    {settings.language}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
                  <p className="text-[10px] text-slate-500 uppercase">
                    Display Currency
                  </p>
                  <p className="text-xs font-semibold text-white mt-1">
                    {settings.currency}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
                  <p className="text-[10px] text-slate-500 uppercase">
                    Timezone
                  </p>
                  <p className="text-xs font-semibold text-white mt-1 truncate">
                    {settings.timezone}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right: KYC Summary + Quick Links */}
        <div className="lg:col-span-4 space-y-6">
          {/* KYC Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck size={16} className="text-cyan-400" /> KYC Status
              </h3>
              <Link
                href="/kyc"
                className="text-[11px] font-semibold text-cyan-400 hover:underline"
              >
                Manage
              </Link>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span
                  className={`font-bold ${
                    kyc.status === "Verified"
                      ? "text-emerald-400"
                      : kyc.status === "Pending Review"
                      ? "text-amber-400"
                      : "text-cyan-300"
                  }`}
                >
                  {kyc.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tier</span>
                <span className="text-white font-semibold">{tierLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Legal Name</span>
                <span className="text-white font-semibold truncate max-w-[160px]">
                  {kyc.fullName || "Not submitted"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nationality</span>
                <span className="text-white font-semibold">
                  {kyc.nationality || "—"}
                </span>
              </div>
            </div>

            {kyc.status !== "Verified" && (
              <Link
                href="/kyc"
                className="block w-full text-center py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
              >
                {kyc.status === "Pending Review"
                  ? "View Verification"
                  : "Start KYC Verification"}
              </Link>
            )}
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl space-y-3"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles size={15} className="text-cyan-400" /> Account Shortcuts
            </h3>

            <div className="space-y-1.5">
              {[
                { label: "Transactions Audit Trail", href: "/transactions", icon: TrendingUp },
                { label: "Funds Log (Wallet In/Out)", href: "/wallet/logs", icon: Wallet },
                { label: "Trading History", href: "/trading-history", icon: Clock },
                { label: "Referrals & Affiliates", href: "/referrals", icon: Users },
                { label: "Account Settings", href: "/settings", icon: User },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 text-xs font-medium text-slate-300 hover:text-white transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={15} className="text-cyan-400" />
                      {item.label}
                    </span>
                    <ArrowUpRight size={13} className="text-slate-500" />
                  </Link>
                );
              })}
            </div>
          </motion.div>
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