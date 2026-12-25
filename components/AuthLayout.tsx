"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  TrendingUp,
  Zap,
  CheckCircle2,
} from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  badge = "Secure Access",
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--ad-page-deep)] text-[var(--ad-text)] flex relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--ad-grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--ad-grid)_1px,transparent_1px)] bg-[size:56px_56px]" />
        <div className="absolute -top-24 left-1/3 w-[560px] h-[360px] bg-cyan-500/12 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] bg-violet-600/10 rounded-full blur-[120px]" />
      </div>

      <aside className="hidden lg:flex lg:w-[46%] relative z-10 flex-col justify-between p-10 xl:p-14 border-r border-[var(--ad-border)] bg-[var(--ad-card)] backdrop-blur-2xl">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.25)]">
              <Sparkles size={20} className="text-cyan-500 dark:text-cyan-400" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[var(--ad-text)] tracking-tight">Admerce</p>
              <p className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">
                Crypto Brokerage
              </p>
            </div>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-14 max-w-lg space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-600 dark:text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Institutional Multi-Asset Platform
            </div>

            <h1 className="text-4xl xl:text-5xl font-black text-[var(--ad-text)] leading-[1.1] tracking-tight">
              Trade, copy experts & earn yield in one{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-indigo-500 dark:from-cyan-400 dark:to-indigo-400">
                unified ledger
              </span>
            </h1>

            <p className="text-sm text-[var(--ad-muted)] leading-relaxed">
              Access spot & leveraged markets, verified copy trading strategies, and automated yield subscriptions with full audit transparency.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-3 max-w-md">
            {[
              { icon: ShieldCheck, text: "Tiered KYC & 2FA protected withdrawals" },
              { icon: TrendingUp, text: "Real-time subscription yield up to 18.4% APY" },
              { icon: Zap, text: "Quick Trade across Crypto, Forex, Gold & Indices" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--ad-hover)] border border-[var(--ad-border)]"
                >
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                    <Icon size={16} />
                  </div>
                  <span className="text-xs font-medium text-[var(--ad-text-soft)]">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--ad-muted)] pt-6 border-t border-[var(--ad-border)]">
          <span>© {new Date().getFullYear()} Admerce</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-500 dark:text-emerald-400">
            <CheckCircle2 size={13} /> 256-bit Encrypted
          </span>
        </div>
      </aside>

      <div className="flex-1 relative z-10 flex flex-col min-h-screen">
        <header className="h-16 px-4 md:px-8 flex items-center justify-between border-b border-[var(--ad-border)]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ad-muted)] hover:text-[var(--ad-text)] transition"
          >
            <ArrowLeft size={15} /> Back to Home
          </Link>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-300">
            {badge}
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md rounded-3xl bg-[var(--ad-card)] border border-[var(--ad-border)] p-6 md:p-8 shadow-2xl backdrop-blur-2xl space-y-6"
          >
            <Link href="/" className="lg:hidden inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
                <Sparkles size={17} className="text-cyan-500 dark:text-cyan-400" />
              </div>
              <span className="text-base font-extrabold text-[var(--ad-text)]">Admerce</span>
            </Link>

            <div>
              <h2 className="text-2xl font-extrabold text-[var(--ad-text)] tracking-tight">{title}</h2>
              <p className="text-xs md:text-sm text-[var(--ad-muted)] mt-1">{subtitle}</p>
            </div>

            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}