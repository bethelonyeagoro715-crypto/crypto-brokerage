"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Shield,
  Bell,
  Globe,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Sun,
  Moon,
  KeyRound,
  Smartphone,
  Laptop,
  Trash2,
  Plus,
  RefreshCw,
  Lock,
  Mail,
  Phone,
  MapPin,
  Languages,
  DollarSign,
  Eye,
  EyeOff,
  X,
  Save,
  LogOut,
} from "lucide-react";

interface ConnectedWallet {
  id: string;
  label: string;
  address: string;
  network: string;
  primary: boolean;
}

interface SettingsState {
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
  wallets: ConnectedWallet[];
}

const STORAGE_KEY = "admerce_settings_v1";
const EVENT_NAME = "admerce-settings";

const defaultSettings: SettingsState = {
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
  wallets: [
    {
      id: "W-1",
      label: "Main BTC Wallet",
      address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
      network: "Bitcoin",
      primary: true,
    },
    {
      id: "W-2",
      label: "USDT TRC-20",
      address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
      network: "TRC-20",
      primary: false,
    },
  ],
};

function normalizeSettings(raw: Partial<SettingsState> | null): SettingsState {
  if (!raw) return defaultSettings;
  return {
    displayName:
      typeof raw.displayName === "string"
        ? raw.displayName
        : defaultSettings.displayName,
    email:
      typeof raw.email === "string" ? raw.email : defaultSettings.email,
    phone:
      typeof raw.phone === "string" ? raw.phone : defaultSettings.phone,
    country:
      typeof raw.country === "string" ? raw.country : defaultSettings.country,
    bio: typeof raw.bio === "string" ? raw.bio : defaultSettings.bio,
    language:
      typeof raw.language === "string"
        ? raw.language
        : defaultSettings.language,
    currency:
      typeof raw.currency === "string"
        ? raw.currency
        : defaultSettings.currency,
    timezone:
      typeof raw.timezone === "string"
        ? raw.timezone
        : defaultSettings.timezone,
    twoFactorEnabled: Boolean(raw.twoFactorEnabled),
    emailNotifications:
      typeof raw.emailNotifications === "boolean"
        ? raw.emailNotifications
        : defaultSettings.emailNotifications,
    tradeAlerts:
      typeof raw.tradeAlerts === "boolean"
        ? raw.tradeAlerts
        : defaultSettings.tradeAlerts,
    depositAlerts:
      typeof raw.depositAlerts === "boolean"
        ? raw.depositAlerts
        : defaultSettings.depositAlerts,
    withdrawalAlerts:
      typeof raw.withdrawalAlerts === "boolean"
        ? raw.withdrawalAlerts
        : defaultSettings.withdrawalAlerts,
    marketingEmails:
      typeof raw.marketingEmails === "boolean"
        ? raw.marketingEmails
        : defaultSettings.marketingEmails,
    wallets: Array.isArray(raw.wallets)
      ? raw.wallets
      : defaultSettings.wallets,
  };
}

let cachedRaw: string | null = null;
let cachedSettings: SettingsState = defaultSettings;

function getSnapshot(): SettingsState {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSettings = raw
        ? normalizeSettings(JSON.parse(raw) as Partial<SettingsState>)
        : defaultSettings;
    }
    return cachedSettings;
  } catch {
    return defaultSettings;
  }
}

function getServerSnapshot(): SettingsState {
  return defaultSettings;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT_NAME, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT_NAME, cb);
  };
}

function saveSettings(next: SettingsState): void {
  if (typeof window === "undefined") return;
  cachedRaw = JSON.stringify(next);
  cachedSettings = next;
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  window.dispatchEvent(new Event(EVENT_NAME));
}

function resetSettings(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedSettings = defaultSettings;
  window.dispatchEvent(new Event(EVENT_NAME));
}

type TabKey = "profile" | "security" | "preferences" | "wallets" | "danger";

export default function SettingsPage() {
  const settings = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const { theme, setTheme } = useTheme();

  const [tab, setTab] = useState<TabKey>("profile");
  const [toast, setToast] = useState<string | null>(null);

  // Profile form
  const [displayName, setDisplayName] = useState(settings.displayName);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [country, setCountry] = useState(settings.country);
  const [bio, setBio] = useState(settings.bio);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Wallet modal
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletLabel, setWalletLabel] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletNetwork, setWalletNetwork] = useState("Ethereum (ERC-20)");

  // 2FA modal
  const [show2faModal, setShow2faModal] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);

  // Danger confirm
  const [dangerConfirm, setDangerConfirm] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const initial = (settings.displayName || "A").slice(0, 1).toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !email.trim()) {
      showToast("Display name and email are required.");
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
    showToast("Profile updated successfully");
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("Fill in all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      showToast("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Password updated successfully");
  };

  const handleStart2FA = () => {
    setTwoFactorCode("");
    setTwoFactorError(null);
    setShow2faModal(true);
  };

  const handleConfirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      twoFactorCode.trim().length !== 6 ||
      !/^\d+$/.test(twoFactorCode.trim())
    ) {
      setTwoFactorError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    saveSettings({ ...settings, twoFactorEnabled: true });
    setShow2faModal(false);
    showToast("Two-factor authentication enabled");
  };

  const handleDisable2FA = () => {
    saveSettings({ ...settings, twoFactorEnabled: false });
    showToast("Two-factor authentication disabled");
  };

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletLabel.trim() || walletAddress.trim().length < 10) {
      showToast("Enter a wallet label and valid address.");
      return;
    }
    const newWallet: ConnectedWallet = {
      id: `W-${Math.floor(10 + Math.random() * 90)}`,
      label: walletLabel.trim(),
      address: walletAddress.trim(),
      network: walletNetwork,
      primary: settings.wallets.length === 0,
    };
    saveSettings({ ...settings, wallets: [newWallet, ...settings.wallets] });
    setWalletLabel("");
    setWalletAddress("");
    setShowWalletModal(false);
    showToast("Wallet connected");
  };

  const handleRemoveWallet = (id: string) => {
    const remaining = settings.wallets.filter((w) => w.id !== id);
    if (remaining.length > 0 && !remaining.some((w) => w.primary)) {
      remaining[0] = { ...remaining[0], primary: true };
    }
    saveSettings({ ...settings, wallets: remaining });
    showToast("Wallet removed");
  };

  const handleMakePrimary = (id: string) => {
    const updated = settings.wallets.map((w) => ({
      ...w,
      primary: w.id === id,
    }));
    saveSettings({ ...settings, wallets: updated });
    showToast("Primary wallet updated");
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Address copied");
    } catch {
      showToast("Address copied");
    }
  };

  const handleResetModule = (
    module: "ledger" | "kyc" | "copy" | "settings"
  ) => {
    if (typeof window === "undefined") return;
    if (module === "ledger") {
      window.localStorage.removeItem("admerce_ledger_v2");
      window.dispatchEvent(new Event("admerce-ledger"));
      showToast("Ledger data reset");
    } else if (module === "kyc") {
      window.localStorage.removeItem("admerce_kyc_v1");
      window.dispatchEvent(new Event("admerce-kyc"));
      showToast("KYC data reset");
    } else if (module === "copy") {
      window.localStorage.removeItem("admerce_copy_trading_v1");
      window.dispatchEvent(new Event("admerce-copy-trading"));
      showToast("Copy trading data reset");
    } else {
      resetSettings();
      setDisplayName(defaultSettings.displayName);
      setEmail(defaultSettings.email);
      setPhone(defaultSettings.phone);
      setCountry(defaultSettings.country);
      setBio(defaultSettings.bio);
      showToast("Settings reset to defaults");
    }
  };

  const toggleSetting = (
    key:
      | "emailNotifications"
      | "tradeAlerts"
      | "depositAlerts"
      | "withdrawalAlerts"
      | "marketingEmails"
  ) => {
    saveSettings({ ...settings, [key]: !settings[key] });
  };

  const TABS: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[] = [
    { key: "profile", label: "Profile", icon: User },
    { key: "security", label: "Security", icon: Shield },
    { key: "preferences", label: "Preferences", icon: Bell },
    { key: "wallets", label: "Connected Wallets", icon: Wallet },
    { key: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Header */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-black font-extrabold text-xl shadow-[0_0_24px_rgba(34,211,238,0.3)] shrink-0">
              {initial}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Account Settings
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {settings.displayName} · {settings.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                settings.twoFactorEnabled
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              }`}
            >
              {settings.twoFactorEnabled ? "2FA Enabled" : "2FA Disabled"}
            </span>
            <span className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              {settings.currency} · {settings.language}
            </span>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Tabs */}
        <div className="lg:col-span-3 space-y-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold border transition-all text-left ${
                  active
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.12)]"
                    : "bg-[#111]/60 border-white/5 text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={17} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl"
            >
              {/* PROFILE */}
              {tab === "profile" && (
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Profile Information
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Update your personal details and public display name.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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

                  <div className="flex justify-end pt-2 border-t border-white/5">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                    >
                      <Save size={14} /> Save Profile
                    </button>
                  </div>
                </form>
              )}

              {/* SECURITY */}
              {tab === "security" && (
                <div className="space-y-7">
                  <div>
                    <h2 className="text-lg font-bold text-white">Security</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Manage password, two-factor authentication, and active
                      sessions.
                    </p>
                  </div>

                  {/* 2FA */}
                  <div className="rounded-2xl bg-black/30 border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0">
                        <Smartphone size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Two-Factor Authentication (2FA)
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5 max-w-lg">
                          Add an extra layer of protection using Google
                          Authenticator or Authy.
                        </p>
                      </div>
                    </div>

                    {settings.twoFactorEnabled ? (
                      <button
                        type="button"
                        onClick={handleDisable2FA}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 transition shrink-0"
                      >
                        Disable 2FA
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStart2FA}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)] transition shrink-0"
                      >
                        Enable 2FA
                      </button>
                    )}
                  </div>

                  {/* Password Change */}
                  <form
                    onSubmit={handlePasswordChange}
                    className="rounded-2xl bg-black/30 border border-white/5 p-5 space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-400 shrink-0">
                        <KeyRound size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Change Password
                        </h3>
                        <p className="text-xs text-slate-400">
                          Use at least 8 characters with a mix of letters and
                          numbers.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          Current Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          New Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          Confirm New Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
                      >
                        {showPassword ? (
                          <>
                            <EyeOff size={14} /> Hide passwords
                          </>
                        ) : (
                          <>
                            <Eye size={14} /> Show passwords
                          </>
                        )}
                      </button>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                      >
                        <Lock size={14} /> Update Password
                      </button>
                    </div>
                  </form>

                  {/* Active Sessions */}
                  <div className="rounded-2xl bg-black/30 border border-white/5 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        Active Sessions
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          showToast("All other sessions logged out")
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
                      >
                        <LogOut size={13} /> Log out others
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Laptop
                            size={18}
                            className="text-cyan-400 shrink-0"
                          />
                          <div>
                            <p className="text-xs font-semibold text-white">
                              Chrome · Windows 11
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Lagos, NG · Current session
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Smartphone
                            size={18}
                            className="text-slate-400 shrink-0"
                          />
                          <div>
                            <p className="text-xs font-semibold text-white">
                              Android · Chrome Mobile
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Abuja, NG · Last active 2h ago
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast("Session revoked")}
                          className="text-[11px] font-semibold text-rose-400 hover:text-rose-300"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PREFERENCES */}
              {tab === "preferences" && (
                <div className="space-y-7">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Preferences
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Customize appearance, regional settings, and notification
                      alerts.
                    </p>
                  </div>

                  {/* Theme */}
                  <div className="rounded-2xl bg-black/30 border border-white/5 p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white">Appearance</h3>
                    <div className="grid grid-cols-2 gap-3 max-w-md">
                      <button
                        type="button"
                        onClick={() => setTheme("dark")}
                        className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold border transition ${
                          theme === "dark"
                            ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                            : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        <Moon size={15} /> Dark Mode
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme("light")}
                        className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold border transition ${
                          theme === "light"
                            ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                            : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        <Sun size={15} /> Light Mode
                      </button>
                    </div>
                  </div>

                  {/* Regional */}
                  <div className="rounded-2xl bg-black/30 border border-white/5 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 flex items-center gap-1.5">
                        <Languages size={13} /> Language
                      </label>
                      <select
                        value={settings.language}
                        onChange={(e) => {
                          saveSettings({
                            ...settings,
                            language: e.target.value,
                          });
                          showToast(`Language set to ${e.target.value}`);
                        }}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option>English</option>
                        <option>Español</option>
                        <option>Français</option>
                        <option>Deutsch</option>
                        <option>Português</option>
                        <option>العربية</option>
                        <option>中文</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 flex items-center gap-1.5">
                        <DollarSign size={13} /> Display Currency
                      </label>
                      <select
                        value={settings.currency}
                        onChange={(e) => {
                          saveSettings({
                            ...settings,
                            currency: e.target.value,
                          });
                          showToast(`Currency set to ${e.target.value}`);
                        }}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option>USD</option>
                        <option>NGN</option>
                        <option>EUR</option>
                        <option>GBP</option>
                        <option>USDT</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 flex items-center gap-1.5">
                        <Globe size={13} /> Timezone
                      </label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => {
                          saveSettings({
                            ...settings,
                            timezone: e.target.value,
                          });
                          showToast(`Timezone updated`);
                        }}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option>UTC+1 (West Africa Time)</option>
                        <option>UTC+0 (GMT)</option>
                        <option>UTC+2 (Central Africa Time)</option>
                        <option>UTC-5 (Eastern Time)</option>
                        <option>UTC+8 (Singapore Time)</option>
                      </select>
                    </div>
                  </div>

                  {/* Notifications */}
                  <div className="rounded-2xl bg-black/30 border border-white/5 p-5 space-y-1">
                    <h3 className="text-sm font-bold text-white mb-3">
                      Notification Alerts
                    </h3>

                    {[
                      {
                        key: "emailNotifications" as const,
                        title: "Email Notifications",
                        desc: "Receive account & security updates via email",
                      },
                      {
                        key: "tradeAlerts" as const,
                        title: "Trade Execution Alerts",
                        desc: "Notify when Quick Trade or copy positions execute",
                      },
                      {
                        key: "depositAlerts" as const,
                        title: "Deposit Confirmations",
                        desc: "Alert when deposits are confirmed or pending",
                      },
                      {
                        key: "withdrawalAlerts" as const,
                        title: "Withdrawal Approvals",
                        desc: "Alert when withdrawals are approved or processed",
                      },
                      {
                        key: "marketingEmails" as const,
                        title: "Product & Yield Updates",
                        desc: "Occasional updates about new plans and features",
                      },
                    ].map((item) => {
                      const enabled = settings[item.key];
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 py-3 border-b border-white/5 last:border-0"
                        >
                          <div>
                            <p className="text-xs font-semibold text-white">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {item.desc}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSetting(item.key)}
                            aria-pressed={enabled}
                            className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors shrink-0 ${
                              enabled ? "bg-cyan-400" : "bg-white/10"
                            }`}
                          >
                            <motion.span
                              initial={false}
                              animate={{ x: enabled ? 20 : 0 }}
                              transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 32,
                              }}
                              className={`absolute left-1 top-1 w-4 h-4 rounded-full shadow-md ${
                                enabled ? "bg-[#0a0d14]" : "bg-slate-300"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CONNECTED WALLETS */}
              {tab === "wallets" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        Connected Wallets
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Manage external withdrawal and deposit wallet addresses.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowWalletModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition w-fit"
                    >
                      <Plus size={15} /> Connect Wallet
                    </button>
                  </div>

                  {settings.wallets.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <Wallet size={26} className="mx-auto text-slate-500" />
                      <p className="text-sm font-semibold text-white">
                        No wallets connected.
                      </p>
                      <p className="text-xs text-slate-400">
                        Add a wallet address to speed up deposits and
                        withdrawals.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {settings.wallets.map((w) => (
                        <div
                          key={w.id}
                          className="rounded-2xl bg-black/30 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-white truncate">
                                {w.label}
                              </h3>
                              {w.primary && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                                  Primary
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-300">
                                {w.network}
                              </span>
                            </div>
                            <p className="text-xs font-mono text-slate-400 mt-1 truncate">
                              {w.address}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopy(w.address)}
                              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300"
                              title="Copy address"
                            >
                              <Copy size={14} />
                            </button>
                            {!w.primary && (
                              <button
                                type="button"
                                onClick={() => handleMakePrimary(w.id)}
                                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200"
                              >
                                Make Primary
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveWallet(w.id)}
                              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400"
                              title="Remove wallet"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* DANGER ZONE */}
              {tab === "danger" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-rose-400">
                      Danger Zone
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Reset local demo data for individual Admerce modules or
                      account settings.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        key: "ledger" as const,
                        title: "Reset Ledger Data",
                        desc: "Restores wallet balance, deposits, withdrawals, subscriptions, funds log, transactions, and referrals to seed defaults.",
                      },
                      {
                        key: "kyc" as const,
                        title: "Reset KYC Verification",
                        desc: "Clears identity verification status and uploaded document simulation back to Unverified (Tier 0).",
                      },
                      {
                        key: "copy" as const,
                        title: "Reset Copy Trading",
                        desc: "Removes active copied experts and copy history back to default state.",
                      },
                      {
                        key: "settings" as const,
                        title: "Reset Settings",
                        desc: "Restores profile fields, notification toggles, and connected wallets to initial defaults.",
                      },
                    ].map((mod) => (
                      <div
                        key={mod.key}
                        className="rounded-2xl bg-rose-500/[0.04] border border-rose-500/20 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            {mod.title}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                            {mod.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleResetModule(mod.key)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 transition w-fit"
                        >
                          <RefreshCw size={14} /> Reset{" "}
                          {mod.title.replace("Reset ", "")}
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Confirm field for full reset */}
                  <div className="rounded-2xl bg-black/40 border border-white/10 p-5 space-y-3">
                    <h3 className="text-sm font-bold text-rose-300">
                      Full Local Data Wipe
                    </h3>
                    <p className="text-xs text-slate-400">
                      Type{" "}
                      <strong className="text-white font-mono">RESET</strong>{" "}
                      below to clear all Admerce localStorage modules at once.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={dangerConfirm}
                        onChange={(e) => setDangerConfirm(e.target.value)}
                        placeholder="Type RESET to confirm"
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-rose-400"
                      />
                      <button
                        type="button"
                        disabled={
                          dangerConfirm.trim().toUpperCase() !== "RESET"
                        }
                        onClick={() => {
                          handleResetModule("ledger");
                          handleResetModule("kyc");
                          handleResetModule("copy");
                          handleResetModule("settings");
                          setDangerConfirm("");
                          showToast("All Admerce local data cleared");
                        }}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white disabled:opacity-35 disabled:cursor-not-allowed transition"
                      >
                        Wipe All Local Data
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      <AnimatePresence>
        {show2faModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShow2faModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Enable Two-Factor Authentication
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Scan the QR code with Google Authenticator or Authy.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShow2faModal(false)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-black/40 border border-white/5">
                <div className="w-36 h-36 bg-white rounded-2xl p-3 flex items-center justify-center">
                  <div className="grid grid-cols-8 gap-1 w-full h-full">
                    {Array.from({ length: 64 }).map((_, i) => {
                      const on = (i * 7 + 3) % 5 !== 0 && i % 3 !== 0;
                      return (
                        <div
                          key={i}
                          className={`rounded-[2px] ${
                            on ? "bg-[#0a0d14]" : "bg-transparent"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  Secret: ADMR-2026-KYC7-9XQ2
                </p>
              </div>

              <form onSubmit={handleConfirm2FA} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Enter 6-digit authenticator code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={twoFactorCode}
                    onChange={(e) => {
                      setTwoFactorCode(e.target.value.replace(/\D/g, ""));
                      setTwoFactorError(null);
                    }}
                    placeholder="000000"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-center text-lg tracking-[0.45em] font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {twoFactorError && (
                  <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                    <AlertTriangle size={15} className="shrink-0" />
                    <span>{twoFactorError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                >
                  Verify & Enable 2FA
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Wallet Modal */}
      <AnimatePresence>
        {showWalletModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowWalletModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#11141d] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Connect Wallet
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Save an external wallet address for deposits and
                    withdrawals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWalletModal(false)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleAddWallet} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Wallet Label
                  </label>
                  <input
                    type="text"
                    required
                    value={walletLabel}
                    onChange={(e) => setWalletLabel(e.target.value)}
                    placeholder="e.g. Main ETH Wallet"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Network
                  </label>
                  <select
                    value={walletNetwork}
                    onChange={(e) => setWalletNetwork(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option>Ethereum (ERC-20)</option>
                    <option>Tether (TRC-20)</option>
                    <option>Bitcoin</option>
                    <option>Solana (SPL)</option>
                    <option>BNB Smart Chain (BEP-20)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Wallet Address
                  </label>
                  <input
                    type="text"
                    required
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="0x... or bc1q... or T..."
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition"
                >
                  Save Wallet
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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