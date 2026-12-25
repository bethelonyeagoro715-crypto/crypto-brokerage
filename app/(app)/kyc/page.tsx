"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  User,
  FileText,
  MapPin,
  Camera,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  ArrowRight,
  ArrowLeft,
  Lock,
  BadgeCheck,
  Globe,
  CreditCard,
  Sparkles,
  Check,
  X,
} from "lucide-react";

type KycStatus = "Unverified" | "Pending Review" | "Verified";

interface KycState {
  status: KycStatus;
  tier: 0 | 1 | 2 | 3;
  fullName: string;
  dob: string;
  nationality: string;
  phone: string;
  occupation: string;
  docType: "Passport" | "National ID" | "Driver License";
  docNumber: string;
  docFront: string;
  docBack: string;
  country: string;
  city: string;
  address: string;
  postalCode: string;
  addressProof: string;
  selfieCaptured: boolean;
  submittedAt: string;
  reference: string;
}

const KEY = "admerce_kyc_v1";

const defaultKyc: KycState = {
  status: "Unverified",
  tier: 0,
  fullName: "",
  dob: "",
  nationality: "",
  phone: "",
  occupation: "",
  docType: "Passport",
  docNumber: "",
  docFront: "",
  docBack: "",
  country: "",
  city: "",
  address: "",
  postalCode: "",
  addressProof: "",
  selfieCaptured: false,
  submittedAt: "",
  reference: "",
};

let cachedRaw: string | null = null;
let cachedKyc: KycState = defaultKyc;

function getKycSnapshot(): KycState {
  if (typeof window === "undefined") return defaultKyc;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedKyc = raw ? (JSON.parse(raw) as KycState) : defaultKyc;
    }
    return cachedKyc;
  } catch {
    return defaultKyc;
  }
}

function getServerKycSnapshot(): KycState {
  return defaultKyc;
}

function subscribeKyc(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("admerce-kyc", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("admerce-kyc", cb);
  };
}

function saveKyc(next: KycState) {
  cachedRaw = JSON.stringify(next);
  cachedKyc = next;
  window.localStorage.setItem(KEY, cachedRaw);
  window.dispatchEvent(new Event("admerce-kyc"));
}

const STEPS = [
  { id: 1, title: "Personal Info", icon: User },
  { id: 2, title: "Identity Document", icon: FileText },
  { id: 3, title: "Address Proof", icon: MapPin },
  { id: 4, title: "Selfie & Liveness", icon: Camera },
  { id: 5, title: "Review & Submit", icon: ShieldCheck },
];

const TIERS = [
  { tier: 0, name: "Unverified", limit: "$0 / day", desc: "Basic browsing only" },
  { tier: 1, name: "Tier 1 · Basic", limit: "$5,000 / day", desc: "Deposits & limited withdrawals" },
  { tier: 2, name: "Tier 2 · Standard", limit: "$50,000 / day", desc: "Full crypto + fiat withdrawals" },
  { tier: 3, name: "Tier 3 · Institutional", limit: "Unlimited", desc: "Priority OTC & API access" },
];

export default function KycPage() {
  const kyc = useSyncExternalStore(
    subscribeKyc,
    getKycSnapshot,
    getServerKycSnapshot
  );

  const [step, setStep] = useState(1);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("");
  const [phone, setPhone] = useState("");
  const [occupation, setOccupation] = useState("");

  const [docType, setDocType] = useState<"Passport" | "National ID" | "Driver License">("Passport");
  const [docNumber, setDocNumber] = useState("");
  const [docFront, setDocFront] = useState("");
  const [docBack, setDocBack] = useState("");

  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [addressProof, setAddressProof] = useState("");

  const [selfieCaptured, setSelfieCaptured] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileMock = (
    label: string,
    setter: (v: string) => void
  ) => {
    setter(`${label.replace(/\s+/g, "_").toLowerCase()}_uploaded.png`);
    setErrorMsg(null);
  };

  const validateStep = (): boolean => {
    setErrorMsg(null);
    if (step === 1) {
      if (!fullName.trim() || !dob || !nationality.trim() || !phone.trim()) {
        setErrorMsg("Please complete your full name, date of birth, nationality, and phone.");
        return false;
      }
    }
    if (step === 2) {
      if (!docNumber.trim() || !docFront) {
        setErrorMsg("Enter your document number and upload the front of your ID.");
        return false;
      }
    }
    if (step === 3) {
      if (!country.trim() || !city.trim() || !address.trim() || !addressProof) {
        setErrorMsg("Complete your address and upload proof of address.");
        return false;
      }
    }
    if (step === 4) {
      if (!selfieCaptured) {
        setErrorMsg("Capture a live selfie to continue.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const handleBack = () => {
    setErrorMsg(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = () => {
    if (!validateStep()) return;
    const next: KycState = {
      status: "Pending Review",
      tier: 1,
      fullName: fullName.trim(),
      dob,
      nationality: nationality.trim(),
      phone: phone.trim(),
      occupation: occupation.trim(),
      docType,
      docNumber: docNumber.trim(),
      docFront,
      docBack,
      country: country.trim(),
      city: city.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      addressProof,
      selfieCaptured,
      submittedAt: "Just now",
      reference: `KYC-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    saveKyc(next);
    setStep(1);
  };

  const resetKyc = () => {
    saveKyc(defaultKyc);
    setFullName("");
    setDob("");
    setNationality("");
    setPhone("");
    setOccupation("");
    setDocNumber("");
    setDocFront("");
    setDocBack("");
    setCountry("");
    setCity("");
    setAddress("");
    setPostalCode("");
    setAddressProof("");
    setSelfieCaptured(false);
    setStep(1);
    setErrorMsg(null);
  };

  const progressPercent =
    kyc.status === "Verified"
      ? 100
      : kyc.status === "Pending Review"
      ? 85
      : ((step - 1) / 5) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto space-y-6"
    >
      {/* Top Header Banner */}
      <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Identity Verification (KYC)
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    kyc.status === "Verified"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : kyc.status === "Pending Review"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                  }`}
                >
                  {kyc.status}
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-400 mt-1.5 max-w-2xl">
                Verify your identity to unlock higher withdrawal limits, fiat channels, and full subscription access on Admerce.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-black/40 border border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Current Tier
              </p>
              <p className="text-sm font-bold text-cyan-400 mt-0.5">
                Tier {kyc.tier} · {TIERS[kyc.tier]?.limit}
              </p>
            </div>
            {kyc.status !== "Unverified" && (
              <button
                onClick={resetKyc}
                className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
              >
                Reset KYC Demo
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="relative z-10 mt-6">
          <div className="flex justify-between text-[11px] text-slate-400 mb-2">
            <span>Verification Progress</span>
            <span className="font-semibold text-cyan-400">{Math.round(progressPercent)}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Wizard / Status */}
        <div className="lg:col-span-8">
          {kyc.status === "Pending Review" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-8 text-center shadow-2xl"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                <Clock size={30} />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Application Under Review
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto">
                Thank you, <span className="text-white font-semibold">{kyc.fullName}</span>. Your documents were submitted{" "}
                <span className="text-cyan-400">{kyc.submittedAt || "Just now"}</span> and are being reviewed by our compliance team. Typical review time is 15–30 minutes.
              </p>

              <div className="max-w-md mx-auto mt-6 p-4 rounded-2xl bg-black/40 border border-white/5 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reference</span>
                  <span className="font-mono text-white">{kyc.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Document</span>
                  <span className="text-white">{kyc.docType} ••••{kyc.docNumber.slice(-4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Tier</span>
                  <span className="text-cyan-400 font-semibold">Tier 1 · $5,000/day</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 mt-6">
                <Link
                  href="/"
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold transition"
                >
                  Return to Dashboard
                </Link>
                <button
                  onClick={() => saveKyc({ ...kyc, status: "Verified", tier: 2 })}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition"
                >
                  Simulate Approval (Tier 2)
                </button>
              </div>
            </motion.div>
          ) : kyc.status === "Verified" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-8 text-center shadow-2xl"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                <BadgeCheck size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Identity Verified
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto">
                Your account is fully verified at{" "}
                <span className="text-emerald-400 font-semibold">
                  Tier {kyc.tier} ({TIERS[kyc.tier]?.limit})
                </span>
                . All deposit, withdrawal, and subscription features are unlocked.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto mt-6 text-left text-xs">
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                  <p className="text-slate-400">Holder</p>
                  <p className="text-white font-semibold mt-1 truncate">
                    {kyc.fullName || "Alex Trader"}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                  <p className="text-slate-400">Document</p>
                  <p className="text-white font-semibold mt-1">
                    {kyc.docType}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                  <p className="text-slate-400">Daily Limit</p>
                  <p className="text-cyan-400 font-semibold mt-1">
                    {TIERS[kyc.tier]?.limit}
                  </p>
                </div>
              </div>

              <div className="flex justify-center gap-3 mt-6">
                <Link
                  href="/wallet/withdraw"
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold transition"
                >
                  Go to Withdrawals
                </Link>
                <button
                  onClick={resetKyc}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
                >
                  Reset Demo
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 shadow-2xl space-y-6">
              {/* Step indicators */}
              <div className="grid grid-cols-5 gap-2">
                {STEPS.map((s) => {
                  const Icon = s.icon;
                  const active = step === s.id;
                  const done = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (s.id < step) setStep(s.id);
                      }}
                      className={`flex flex-col items-center gap-2 p-2.5 rounded-2xl border transition-all text-center ${
                        active
                          ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300"
                          : done
                          ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                          : "bg-white/[0.02] border-white/5 text-slate-500"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-black/30">
                        {done ? <Check size={15} /> : <Icon size={15} />}
                      </div>
                      <span className="text-[10px] font-semibold hidden sm:block leading-tight">
                        {s.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {/* Step 1: Personal Info */}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Personal Information
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Must match your government-issued ID exactly.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Full Legal Name
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Alex Chinedu Trader"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Date of Birth
                          </label>
                          <input
                            type="date"
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Nationality
                          </label>
                          <input
                            type="text"
                            value={nationality}
                            onChange={(e) => setNationality(e.target.value)}
                            placeholder="e.g. Nigerian"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+234 800 000 0000"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Occupation (Optional)
                          </label>
                          <input
                            type="text"
                            value={occupation}
                            onChange={(e) => setOccupation(e.target.value)}
                            placeholder="e.g. Software Engineer / Investor"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Identity Document */}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Identity Document
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Upload a clear photo of your government-issued ID.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          Document Type
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                          {(["Passport", "National ID", "Driver License"] as const).map(
                            (type) => (
                              <button
                                key={type}
                                type="button"
                                onClick={() => setDocType(type)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                                  docType === type
                                    ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300"
                                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                                }`}
                              >
                                {type}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          Document Number
                        </label>
                        <input
                          type="text"
                          value={docNumber}
                          onChange={(e) => setDocNumber(e.target.value)}
                          placeholder="Enter ID / Passport number"
                          className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          {
                            label: "Front of Document",
                            value: docFront,
                            setter: setDocFront,
                            required: true,
                          },
                          {
                            label: "Back of Document (if applicable)",
                            value: docBack,
                            setter: setDocBack,
                            required: false,
                          },
                        ].map((slot) => (
                          <div key={slot.label}>
                            <label className="block text-xs text-slate-400 mb-1.5">
                              {slot.label} {slot.required && "*"}
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                handleFileMock(slot.label, slot.setter)
                              }
                              className={`w-full h-32 rounded-2xl border border-dashed flex flex-col items-center justify-center gap-2 transition ${
                                slot.value
                                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                                  : "bg-black/40 border-white/15 hover:border-cyan-400/50 text-slate-400 hover:text-white"
                              }`}
                            >
                              {slot.value ? (
                                <>
                                  <CheckCircle2 size={22} />
                                  <span className="text-xs font-semibold truncate max-w-[85%]">
                                    {slot.value}
                                  </span>
                                  <span className="text-[10px] opacity-75">
                                    Click to replace
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Upload size={22} />
                                  <span className="text-xs font-semibold">
                                    Click to upload
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    JPG, PNG or PDF up to 10MB
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 3: Address Proof */}
                  {step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Address Verification
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Provide your residential address and upload a recent utility bill or bank statement (issued within 3 months).
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Country
                          </label>
                          <input
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            placeholder="e.g. Nigeria"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            City
                          </label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Lagos"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Residential Street Address
                          </label>
                          <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Street, apartment, landmark"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1.5">
                            Postal / ZIP Code
                          </label>
                          <input
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="e.g. 100001"
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">
                          Proof of Address Document *
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            handleFileMock("Proof of Address", setAddressProof)
                          }
                          className={`w-full h-32 rounded-2xl border border-dashed flex flex-col items-center justify-center gap-2 transition ${
                            addressProof
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                              : "bg-black/40 border-white/15 hover:border-cyan-400/50 text-slate-400 hover:text-white"
                          }`}
                        >
                          {addressProof ? (
                            <>
                              <CheckCircle2 size={22} />
                              <span className="text-xs font-semibold">
                                {addressProof}
                              </span>
                              <span className="text-[10px] opacity-75">
                                Click to replace
                              </span>
                            </>
                          ) : (
                            <>
                              <Upload size={22} />
                              <span className="text-xs font-semibold">
                                Upload utility bill / bank statement
                              </span>
                              <span className="text-[10px] text-slate-500">
                                PDF, JPG or PNG up to 10MB
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Selfie & Liveness */}
                  {step === 4 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Selfie & Liveness Check
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Take a clear photo of your face in good lighting. Do not wear hats, sunglasses, or masks.
                        </p>
                      </div>

                      <div className="rounded-3xl bg-black/40 border border-white/10 p-6 text-center">
                        {selfieCaptured ? (
                          <div className="space-y-3">
                            <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                              <CheckCircle2 size={34} />
                            </div>
                            <p className="text-sm font-semibold text-emerald-400">
                              Selfie Captured Successfully
                            </p>
                            <p className="text-xs text-slate-400">
                              Liveness score: <span className="text-cyan-400 font-bold">98.4%</span>
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelfieCaptured(false)}
                              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 border border-white/10 transition"
                            >
                              Retake Selfie
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="w-24 h-24 mx-auto rounded-full bg-cyan-500/10 border-2 border-dashed border-cyan-400/40 flex items-center justify-center text-cyan-400">
                              <Camera size={34} />
                            </div>
                            <p className="text-xs text-slate-400 max-w-sm mx-auto">
                              Position your face inside the circle and click capture to run the simulated liveness check.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSelfieCaptured(true);
                                setErrorMsg(null);
                              }}
                              className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold transition shadow-[0_0_18px_rgba(34,211,238,0.3)]"
                            >
                              Capture Selfie
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Step 5: Review & Submit */}
                  {step === 5 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Review & Submit
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Confirm your details before submitting for compliance review.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-black/40 border border-white/5 divide-y divide-white/5 text-xs">
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Legal Name</span>
                          <span className="text-white font-semibold text-right">
                            {fullName || "—"}
                          </span>
                        </div>
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Date of Birth / Nationality</span>
                          <span className="text-white font-semibold text-right">
                            {dob || "—"} · {nationality || "—"}
                          </span>
                        </div>
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Contact</span>
                          <span className="text-white font-semibold text-right">
                            {phone || "—"}
                          </span>
                        </div>
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Identity Document</span>
                          <span className="text-white font-semibold text-right">
                            {docType} · {docNumber || "—"}
                          </span>
                        </div>
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Residential Address</span>
                          <span className="text-white font-semibold text-right">
                            {address || "—"}, {city || "—"}, {country || "—"}
                          </span>
                        </div>
                        <div className="p-4 flex justify-between gap-4">
                          <span className="text-slate-400">Uploads & Liveness</span>
                          <span className="text-emerald-400 font-semibold text-right">
                            {docFront ? "ID Uploaded" : "Missing ID"} ·{" "}
                            {addressProof ? "Address Proof" : "Missing Proof"} ·{" "}
                            {selfieCaptured ? "Selfie OK" : "No Selfie"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-3.5 text-xs text-cyan-200">
                        <Lock size={16} className="shrink-0 mt-0.5 text-cyan-400" />
                        <p>
                          Your data is encrypted in transit and at rest. Documents are only used for identity verification and are never shared with third parties.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Error notice */}
                  {errorMsg && (
                    <div className="flex items-center gap-2.5 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-4 py-3">
                      <AlertCircle size={16} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Footer Controls */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={step === 1}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                      <ArrowLeft size={15} /> Back
                    </button>

                    {step < 5 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)] transition"
                      >
                        Continue <ArrowRight size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-emerald-400 hover:bg-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.3)] transition"
                      >
                        <ShieldCheck size={15} /> Submit Verification
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Right: Tiers + Security + Checklist */}
        <div className="lg:col-span-4 space-y-6">
          {/* Verification Tiers */}
          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Verification Tiers
              </h3>
              <Sparkles size={15} className="text-cyan-400" />
            </div>

            <div className="space-y-2.5">
              {TIERS.map((t) => {
                const active = kyc.tier === t.tier;
                return (
                  <div
                    key={t.tier}
                    className={`p-3.5 rounded-2xl border transition ${
                      active
                        ? "bg-cyan-500/10 border-cyan-400/40"
                        : "bg-white/[0.02] border-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold ${
                          active ? "text-cyan-300" : "text-white"
                        }`}
                      >
                        {t.name}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {t.limit}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {t.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Compliance Checklist */}
          <div className="rounded-3xl bg-[#111]/60 backdrop-blur-2xl border border-white/5 p-5 shadow-2xl space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Document Requirements
            </h3>
            {[
              { label: "Government ID", done: kyc.docFront.length > 0 || docFront.length > 0 },
              { label: "Proof of Address", done: kyc.addressProof.length > 0 || addressProof.length > 0 },
              { label: "Liveness Selfie", done: kyc.selfieCaptured || selfieCaptured },
              { label: "Compliance Review", done: kyc.status === "Pending Review" || kyc.status === "Verified" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-slate-300">{item.label}</span>
                {item.done ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle2 size={14} /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <X size={14} /> Pending
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Security Notice */}
          <div className="rounded-3xl bg-gradient-to-br from-cyan-500/10 via-blue-600/10 to-indigo-700/15 border border-cyan-500/20 p-5 shadow-xl space-y-2.5">
            <div className="flex items-center gap-2.5 text-cyan-400">
              <Globe size={18} />
              <h3 className="text-sm font-bold text-white">
                Bank-Grade Security
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Admerce uses 256-bit AES encryption, isolated document storage, and manual compliance review to protect your identity.
            </p>
            <div className="pt-2 flex items-center gap-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Lock size={12} /> Encrypted
              </span>
              <span className="inline-flex items-center gap-1">
                <CreditCard size={12} /> PCI-DSS
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={12} /> GDPR
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}