"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Send,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useAuth } from "@/lib/authStore";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { startPasswordReset } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res = startPasswordReset(email);
    if (!res.ok) {
      setError(res.error || "Could not send reset code.");
      return;
    }
    router.push(`/verify-otp?purpose=reset&email=${encodeURIComponent(email)}`);
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your account email and we'll send you a 6-digit code to reset your password."
      badge="Password Recovery"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Account Email
          </label>
          <div className="relative">
            <Mail
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="alex@admerce.app"
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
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
          <Send size={15} /> Send Reset Code
        </button>
      </form>

      <p className="text-center text-xs text-slate-400">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-bold text-cyan-400 hover:underline inline-flex items-center gap-1"
        >
          <ArrowLeft size={12} /> Back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}