"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useAuth, generateOtp, saveAuth } from "@/lib/authStore";

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const purposeParam = searchParams.get("purpose");
  const purpose = purposeParam === "reset" ? "reset" : "signup";

  const { auth, verifySignupOtp, verifyResetOtp } = useAuth();

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [resending, setResending] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const code = digits.join("");

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    setError(null);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    setError(null);
    const focusIdx = Math.min(5, pasted.length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleAutofillDemo = () => {
    const currentOtp = auth.otpCode || "482910";
    const next = currentOtp.split("").slice(0, 6);
    while (next.length < 6) next.push("0");
    setDigits(next);
    setError(null);
  };

  const handleResend = () => {
    if (secondsLeft > 0 || resending) return;
    setResending(true);
    const nextOtp = generateOtp();
    saveAuth({ ...auth, otpCode: nextOtp });
    setSecondsLeft(60);
    setResending(false);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) {
      setError("Enter all 6 digits of your verification code.");
      return;
    }

    if (purpose === "reset") {
      const ok = verifyResetOtp(code);
      if (!ok) {
        setError("Invalid OTP code. Use the demo OTP shown below or resend.");
        return;
      }
      router.push("/reset-password");
      return;
    }

    const ok = verifySignupOtp(code);
    if (!ok) {
      setError("Invalid OTP code. Use the demo OTP shown below or resend.");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <AuthLayout
      title={purpose === "reset" ? "Verify Reset Code" : "Verify Your Email"}
      subtitle={
        purpose === "reset"
          ? `Enter the 6-digit code sent to ${auth.resetEmail || "your email"} to reset your password.`
          : `Enter the 6-digit verification code to activate ${auth.pendingEmail || "your Admerce account"}.`
      }
      badge="OTP Verification"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-6 gap-2.5">
          {digits.map((d, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className="w-full h-13 py-3.5 text-center text-xl font-extrabold font-mono bg-black/40 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition"
            />
          ))}
        </div>

        {/* Demo OTP Box */}
        <div className="p-3.5 rounded-2xl bg-cyan-500/[0.07] border border-cyan-500/20 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-300 flex items-center gap-1.5">
              <KeyRound size={14} className="text-cyan-400" />
              Demo OTP Code:
              <strong className="font-mono text-white tracking-widest ml-1">
                {auth.otpCode || "482910"}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleAutofillDemo}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-[11px] transition"
            >
              Autofill
            </button>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5"
          >
            <AlertTriangle size={15} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <button
          type="submit"
          className="w-full py-3.5 rounded-2xl font-extrabold text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.35)] transition flex items-center justify-center gap-2 text-sm"
        >
          <ShieldCheck size={16} /> Verify & Continue
        </button>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
          <span>
            {secondsLeft > 0
              ? `Resend code in ${secondsLeft}s`
              : "Didn't receive the code?"}
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={secondsLeft > 0 || resending}
            className="inline-flex items-center gap-1.5 font-bold text-cyan-400 hover:underline disabled:opacity-40 disabled:no-underline"
          >
            <RefreshCw size={12} /> Resend OTP
          </button>
        </div>
      </form>

      <div className="text-center text-xs text-slate-400">
        <Link
          href={purpose === "reset" ? "/forgot-password" : "/signup"}
          className="font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1"
        >
          <CheckCircle2 size={12} className="text-cyan-400" /> Back to{" "}
          {purpose === "reset" ? "Forgot Password" : "Sign Up"}{" "}
          <ArrowRight size={12} />
        </Link>
      </div>
    </AuthLayout>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070a10] flex items-center justify-center text-slate-400 text-sm">
          Loading verification...
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}