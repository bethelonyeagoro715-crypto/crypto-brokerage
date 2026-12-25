"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertTriangle,
  LogIn,
  CheckCircle2,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useAuth } from "@/lib/authStore";

export default function LoginPage() {
  const router = useRouter();
  const { loginUser } = useAuth();

  const [email, setEmail] = useState("alex@admerce.app");
  const [password, setPassword] = useState("Admerce2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = loginUser(email, password);
      setLoading(false);
      if (!res.ok) {
        setError(res.error || "Invalid credentials.");
        return;
      }
      router.push("/dashboard");
    }, 450);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your Admerce dashboard, portfolio, and yield strategies."
      badge="Sign In"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Email Address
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
              placeholder="you@example.com"
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-slate-400">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-cyan-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              placeholder="••••••••"
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-11 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="accent-cyan-400 rounded"
          />
          <span className="text-xs text-slate-400">
            Keep me signed in on this device
          </span>
        </label>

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
          disabled={loading}
          className="w-full py-3.5 rounded-2xl font-extrabold text-black bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 shadow-[0_0_22px_rgba(34,211,238,0.35)] transition flex items-center justify-center gap-2 text-sm"
        >
          {loading ? (
            "Signing In..."
          ) : (
            <>
              <LogIn size={16} /> Sign In to Dashboard
            </>
          )}
        </button>
      </form>

      {/* Demo Credentials Hint */}
      <div className="p-3.5 rounded-2xl bg-cyan-500/[0.07] border border-cyan-500/20 text-xs text-cyan-200/90 flex items-start gap-2.5">
        <CheckCircle2 size={15} className="text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-cyan-300">Demo Account Ready</p>
          <p className="mt-0.5 text-slate-300">
            Email: <span className="font-mono text-white">alex@admerce.app</span>{" "}
            · Password:{" "}
            <span className="font-mono text-white">Admerce2026!</span>
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-bold text-cyan-400 hover:underline inline-flex items-center gap-1"
        >
          Create Account <ArrowRight size={12} />
        </Link>
      </p>
    </AuthLayout>
  );
}