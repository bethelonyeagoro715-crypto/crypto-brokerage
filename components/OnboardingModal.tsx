"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  BarChart2,
  TrendingUp,
  ArrowUpDown,
  CreditCard,
  SquarePlus,
  ArrowRight,
  Check,
} from "lucide-react";

export type RiskProfile = "conservative" | "balanced" | "growth";
export type InvestmentGoal = "long_term" | "medium_term" | "short_term";

export interface OnboardingState {
  riskProfile: RiskProfile | "";
  investmentGoal: InvestmentGoal | "";
  completed: boolean;
  completedAt: string;
}

const STORAGE_KEY = "admerce_onboarding_v1";
const EVENT_NAME = "admerce-onboarding";
const OPEN_EVENT = "admerce-open-onboarding";

const defaultOnboarding: OnboardingState = {
  riskProfile: "",
  investmentGoal: "",
  completed: false,
  completedAt: "",
};

function normalizeOnboarding(raw: Partial<OnboardingState> | null): OnboardingState {
  if (!raw) return defaultOnboarding;
  const rp =
    raw.riskProfile === "conservative" ||
    raw.riskProfile === "balanced" ||
    raw.riskProfile === "growth"
      ? raw.riskProfile
      : "";
  const ig =
    raw.investmentGoal === "long_term" ||
    raw.investmentGoal === "medium_term" ||
    raw.investmentGoal === "short_term"
      ? raw.investmentGoal
      : "";

  return {
    riskProfile: rp,
    investmentGoal: ig,
    completed: Boolean(raw.completed && rp && ig),
    completedAt: typeof raw.completedAt === "string" ? raw.completedAt : "",
  };
}

let cachedRaw: string | null = null;
let cachedState: OnboardingState = defaultOnboarding;

function getSnapshot(): OnboardingState {
  if (typeof window === "undefined") return defaultOnboarding;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedState = raw
        ? normalizeOnboarding(JSON.parse(raw) as Partial<OnboardingState>)
        : defaultOnboarding;
    }
    return cachedState;
  } catch {
    return defaultOnboarding;
  }
}

function getServerSnapshot(): OnboardingState {
  return defaultOnboarding;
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

export function saveOnboarding(next: OnboardingState): void {
  if (typeof window === "undefined") return;
  cachedRaw = JSON.stringify(next);
  cachedState = next;
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function resetOnboarding(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  cachedRaw = null;
  cachedState = defaultOnboarding;
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function openOnboarding(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const RISK_OPTIONS: {
  value: RiskProfile;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBox: string;
  iconColor: string;
  selectedCard: string;
  checkColor: string;
}[] = [
  {
    value: "conservative",
    title: "Conservative",
    desc: "Low risk, steady returns. Prioritizes safety.",
    icon: ShieldCheck,
    iconBox: "bg-emerald-500/15 border border-emerald-500/20",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    selectedCard: "border-emerald-500/60 bg-emerald-500/[0.08]",
    checkColor: "text-emerald-500 dark:text-emerald-400",
  },
  {
    value: "balanced",
    title: "Balanced",
    desc: "Moderate risk, balanced growth potential.",
    icon: BarChart2,
    iconBox: "bg-blue-500/15 border border-blue-500/20",
    iconColor: "text-blue-600 dark:text-blue-400",
    selectedCard: "border-blue-500/60 bg-blue-500/[0.08]",
    checkColor: "text-blue-500 dark:text-blue-400",
  },
  {
    value: "growth",
    title: "Aggressive",
    desc: "High risk, maximum growth targeting.",
    icon: TrendingUp,
    iconBox: "bg-rose-500/15 border border-rose-500/20",
    iconColor: "text-rose-600 dark:text-rose-400",
    selectedCard: "border-rose-500/60 bg-rose-500/[0.08]",
    checkColor: "text-rose-500 dark:text-rose-400",
  },
];

const GOAL_OPTIONS: {
  value: InvestmentGoal;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBox: string;
  iconColor: string;
  titleColor: string;
  selectedCard: string;
  checkColor: string;
}[] = [
  {
    value: "long_term",
    title: "Grow Wealth",
    desc: "Long-term capital appreciation.",
    icon: ArrowUpDown,
    iconBox: "bg-violet-500/20 border border-violet-500/25",
    iconColor: "text-violet-600 dark:text-violet-400",
    titleColor: "text-violet-600 dark:text-violet-400",
    selectedCard: "border-violet-500/60 bg-violet-500/[0.08]",
    checkColor: "text-violet-600 dark:text-violet-400",
  },
  {
    value: "medium_term",
    title: "Monthly Income",
    desc: "Regular payouts and dividends.",
    icon: CreditCard,
    iconBox: "bg-emerald-500/20 border border-emerald-500/25",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    titleColor: "text-emerald-600 dark:text-emerald-400",
    selectedCard: "border-emerald-500/60 bg-emerald-500/[0.08]",
    checkColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    value: "short_term",
    title: "Capital Preservation",
    desc: "Protect principal with low risk.",
    icon: SquarePlus,
    iconBox: "bg-amber-500/20 border border-amber-500/25",
    iconColor: "text-amber-600 dark:text-amber-400",
    titleColor: "text-amber-600 dark:text-amber-400",
    selectedCard: "border-amber-500/60 bg-amber-500/[0.08]",
    checkColor: "text-amber-600 dark:text-amber-400",
  },
];

export default function OnboardingModal() {
  const onboarding = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const [step, setStep] = useState<1 | 2>(1);
  const [riskProfile, setRiskProfile] = useState<RiskProfile | "">(onboarding.riskProfile);
  const [investmentGoal, setInvestmentGoal] = useState<InvestmentGoal | "">(onboarding.investmentGoal);
  const [dismissed, setDismissed] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleOpen = () => {
      setRiskProfile(onboarding.riskProfile);
      setInvestmentGoal(onboarding.investmentGoal);
      setStep(onboarding.riskProfile ? 2 : 1);
      setError(null);
      setDismissed(false);
      setManualOpen(true);
    };
    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, [onboarding.riskProfile, onboarding.investmentGoal]);

  const isIncomplete =
    !onboarding.completed || !onboarding.riskProfile || !onboarding.investmentGoal;

  const isOpen = manualOpen || (isIncomplete && !dismissed);

  const handleClose = () => {
    setDismissed(true);
    setManualOpen(false);
  };

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!riskProfile) {
        setError("Select a risk profile to continue.");
        return;
      }
      setStep(2);
      return;
    }
    if (!investmentGoal) {
      setError("Select an investment goal to finish setup.");
      return;
    }
    if (!riskProfile) return;

    saveOnboarding({
      riskProfile,
      investmentGoal,
      completed: true,
      completedAt: new Date().toLocaleString(),
    });

    setManualOpen(false);
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="relative w-full max-w-2xl bg-[var(--ad-card-solid)] border border-[var(--ad-border)] rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative px-6 md:px-8 pt-7 pb-4 flex items-start justify-between z-10">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-[var(--ad-text)] tracking-tight">
                  Welcome to Admerce
                </h2>
                <p className="text-xs md:text-sm text-[var(--ad-muted)] mt-1.5">
                  Let&apos;s personalize your investment experience.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="p-2 -mr-2 text-[var(--ad-muted)] hover:text-[var(--ad-text)] bg-[var(--ad-hover)] hover:bg-[var(--ad-border)] rounded-full transition-colors"
                aria-label="Close onboarding"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 md:px-8 mt-2 mb-6">
              <div className="h-1 w-full bg-[var(--ad-border)] rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: step === 1 ? "50%" : "100%" }}
                  transition={{ duration: 0.35 }}
                  className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-cyan-400 rounded-full"
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-widest">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(1);
                  }}
                  className={
                    step === 1
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-[var(--ad-muted-dim)] hover:text-[var(--ad-text)]"
                  }
                >
                  Risk Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (riskProfile) {
                      setError(null);
                      setStep(2);
                    }
                  }}
                  className={
                    step === 2
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-[var(--ad-muted-dim)] hover:text-[var(--ad-text)]"
                  }
                >
                  Investment Goal
                </button>
              </div>
            </div>

            <div className="px-6 md:px-8 pb-6">
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4"
                  >
                    {RISK_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = riskProfile === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setRiskProfile(opt.value);
                            setError(null);
                          }}
                          className={`relative min-h-[250px] p-6 rounded-2xl border transition-all flex flex-col items-center text-center group ${
                            selected
                              ? opt.selectedCard
                              : "bg-[var(--ad-hover)] border-[var(--ad-border)] hover:border-[var(--ad-border-strong)]"
                          }`}
                        >
                          <div
                            className={`w-14 h-14 rounded-2xl ${opt.iconBox} flex items-center justify-center mb-5 group-hover:scale-105 transition-transform`}
                          >
                            <Icon size={26} className={opt.iconColor} />
                          </div>

                          <h4 className="text-lg font-bold text-[var(--ad-text)]">{opt.title}</h4>
                          <p className="text-xs text-[var(--ad-muted)] mt-2 leading-relaxed max-w-[180px]">
                            {opt.desc}
                          </p>

                          <div
                            className={`mt-auto pt-4 transition-all ${
                              selected ? "opacity-100 scale-100" : "opacity-0 scale-50"
                            } ${opt.checkColor}`}
                          >
                            <Check size={22} strokeWidth={3} />
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4"
                  >
                    {GOAL_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = investmentGoal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setInvestmentGoal(opt.value);
                            setError(null);
                          }}
                          className={`relative min-h-[290px] p-6 rounded-2xl border transition-all flex flex-col items-center text-center group ${
                            selected
                              ? opt.selectedCard
                              : "bg-[var(--ad-hover)] border-[var(--ad-border)] hover:border-[var(--ad-border-strong)]"
                          }`}
                        >
                          <div
                            className={`w-14 h-14 rounded-2xl ${opt.iconBox} flex items-center justify-center mb-6 group-hover:scale-105 transition-transform`}
                          >
                            <Icon size={26} className={opt.iconColor} />
                          </div>

                          <h4 className={`text-lg font-bold ${opt.titleColor}`}>{opt.title}</h4>
                          <p className="text-xs text-[var(--ad-muted)] mt-2.5 leading-relaxed max-w-[180px]">
                            {opt.desc}
                          </p>

                          <div
                            className={`mt-auto pt-4 transition-all ${
                              selected ? "opacity-100 scale-100" : "opacity-0 scale-50"
                            } ${opt.checkColor}`}
                          >
                            <Check size={22} strokeWidth={3} />
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <p className="text-xs text-rose-500 dark:text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5 mt-4">
                  {error}
                </p>
              )}
            </div>

            <div className="px-6 md:px-8 pb-7 pt-1 flex items-center justify-between gap-3">
              {step === 2 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-bold text-[var(--ad-muted)] hover:text-[var(--ad-text)] transition-colors"
                >
                  Back
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleNext}
                disabled={step === 1 ? !riskProfile : !investmentGoal}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/25 disabled:opacity-45 disabled:cursor-not-allowed transition-all"
              >
                {step === 1 ? (
                  <>
                    Next Step <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    Finish Setup <Check size={16} strokeWidth={3} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}