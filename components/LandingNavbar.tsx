"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ChevronDown,
  Search,
  Star,
  PieChart,
  LogIn,
  ArrowRight,
  Menu,
  X,
  Sun,
  Moon,
  CandlestickChart,
  Zap,
  Copy,
  History,
  Layers,
  TrendingUp,
  PlusCircle,
  DollarSign,
  Radio,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  ShieldCheck,
  Settings,
  User,
  List,
  ArrowRightLeft,
  Activity,
  Globe,
  Calculator,
  BarChart3,
  Home,
  Award,
  BookOpen,
  HelpCircle,
  MessageSquare,
  CheckCircle2,
  Sliders,
  Landmark,
} from "lucide-react";

interface MegaLink {
  label: string;
  desc?: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface MegaColumn {
  heading: string;
  links: MegaLink[];
}

interface TopDropdown {
  id: string;
  label: string;
  columns: MegaColumn[];
  featuredTitle: string;
  featuredDesc: string;
  featuredHref: string;
  featuredCta: string;
}

const p = (slug: string) => `/platform/${slug}`;

const TOP_DROPDOWNS: TopDropdown[] = [
  {
    id: "trade",
    label: "Trade",
    featuredTitle: "25x Quick Trade Terminal",
    featuredDesc:
      "Execute Crypto, Forex, Commodities & Indices from one unified wallet with transparent 0.5% fees.",
    featuredHref: "/dashboard",
    featuredCta: "Open Terminal",
    columns: [
      {
        heading: "Execution",
        links: [
          {
            label: "Market Overview",
            desc: "Multi-asset prices & sparklines",
            href: p("market-overview"),
            icon: Globe,
            color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
          },
          {
            label: "Quick Trade Terminal",
            desc: "Instant BUY/SELL up to 25x",
            href: p("quick-trade"),
            icon: Zap,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "Spot & Multi-Asset",
            desc: "Crypto, FX, Gold, Oil & Indices",
            href: p("spot-multi-asset"),
            icon: CandlestickChart,
            color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Leveraged Contracts",
            desc: "1x – 25x with margin guard",
            href: p("leveraged-contracts"),
            icon: Sliders,
            color: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
          },
        ],
      },
      {
        heading: "Tools & Trackers",
        links: [
          {
            label: "Watchlist & Alerts",
            desc: "Starred pairs synced locally",
            href: p("watchlist-alerts"),
            icon: Star,
            color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          },
          {
            label: "Leverage & Profit Calculator",
            desc: "Simulate fees and returns",
            href: p("profit-calculator"),
            icon: Calculator,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
          {
            label: "Trading History",
            desc: "Executed trades & fee ledger",
            href: "/trading-history",
            icon: History,
            color: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
          },
        ],
      },
      {
        heading: "Live Execution",
        links: [
          {
            label: "Open Dashboard",
            desc: "Balance, chart & Quick Trade",
            href: "/dashboard",
            icon: BarChart3,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "Markets App Screen",
            desc: "Authenticated markets workspace",
            href: "/markets",
            icon: CandlestickChart,
            color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
          },
        ],
      },
    ],
  },
  {
    id: "copy",
    label: "Copy Trading",
    featuredTitle: "Verified Copy Experts",
    featuredDesc:
      "Mirror macro, quant, and scalping traders automatically with full pause and stop controls.",
    featuredHref: "/copy-experts",
    featuredCta: "Browse Experts",
    columns: [
      {
        heading: "Discover Experts",
        links: [
          {
            label: "Copy Experts Hub",
            desc: "6 verified strategies live",
            href: p("copy-experts-hub"),
            icon: Copy,
            color: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
          },
          {
            label: "Strategy Leaderboard",
            desc: "Ranked by ROI, win rate & AUM",
            href: p("copy-leaderboard"),
            icon: Award,
            color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          },
          {
            label: "Open Copy Hub",
            desc: "Manage allocations & copy modal",
            href: "/copy-experts",
            icon: Users,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
        ],
      },
      {
        heading: "How It Works",
        links: [
          {
            label: "Auto-Mirroring Mechanics",
            desc: "Funds stay in your wallet",
            href: p("copy-mechanics"),
            icon: Activity,
            color: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
          },
          {
            label: "Copy Risk & Fees",
            desc: "10%–20% profit share clarity",
            href: p("copy-risk-fees"),
            icon: ShieldCheck,
            color: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
          },
        ],
      },
      {
        heading: "Signals",
        links: [
          {
            label: "RealtimeTrade Pulse",
            desc: "Live momentum & alerts",
            href: "/subscriptions/realtime",
            icon: Radio,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
        ],
      },
    ],
  },
  {
    id: "vaults",
    label: "Yield Vaults",
    featuredTitle: "Up to 18.4% APY Vaults",
    featuredDesc:
      "Allocate capital into managed strategies and claim payouts directly to your wallet balance.",
    featuredHref: "/subscriptions",
    featuredCta: "Explore Vaults",
    columns: [
      {
        heading: "Managed Strategies",
        links: [
          {
            label: "All Yield Vaults",
            desc: "6 strategies from 8.2% to 18.4%",
            href: p("all-yield-vaults"),
            icon: Layers,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "BTC Yield Vault",
            desc: "12.5% APY · 30-day cycle",
            href: p("vault-btc"),
            icon: TrendingUp,
            color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          },
          {
            label: "USDT Stable Pool",
            desc: "8.2% APY · flexible",
            href: p("vault-usdt"),
            icon: DollarSign,
            color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "ETH Growth Strategy",
            desc: "10.4% APY · validator rewards",
            href: p("vault-eth"),
            icon: Layers,
            color: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
          },
          {
            label: "SOL High-Yield",
            desc: "15.0% APY · 30-day cycle",
            href: p("vault-sol"),
            icon: Zap,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
        ],
      },
      {
        heading: "Planning & Payouts",
        links: [
          {
            label: "Yield Calculator",
            desc: "Blended APY & monthly projections",
            href: p("yield-calculator"),
            icon: Calculator,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "New Subscription",
            desc: "Allocate from wallet balance",
            href: "/subscriptions/new",
            icon: PlusCircle,
            color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Subscription Earnings",
            desc: "Claimable yield & payout ledger",
            href: "/subscriptions/earnings",
            icon: DollarSign,
            color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
          },
        ],
      },
    ],
  },
  {
    id: "brokerage",
    label: "Brokerage",
    featuredTitle: "Tiered KYC & Dual-Ledger",
    featuredDesc:
      "Bank-grade custody rules, progressive withdrawal limits, and separate Funds Log vs Transactions audit trails.",
    featuredHref: p("dual-ledger"),
    featuredCta: "See Ledger Design",
    columns: [
      {
        heading: "Platform & Trust",
        links: [
          {
            label: "Why Admerce",
            desc: "Unified brokerage architecture",
            href: p("why-admerce"),
            icon: Sparkles,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "KYC Tiers & Limits",
            desc: "Tier 0 to Tier 3 daily caps",
            href: p("kyc-tiers"),
            icon: ShieldCheck,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
          {
            label: "Dual-Ledger Transparency",
            desc: "Funds Log vs Transactions audit",
            href: p("dual-ledger"),
            icon: List,
            color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          },
        ],
      },
      {
        heading: "Funding & Rewards",
        links: [
          {
            label: "Deposits & Withdrawals Guide",
            desc: "Crypto QR & bank/card rails",
            href: p("funding-guide"),
            icon: Landmark,
            color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
          },
          {
            label: "Referral Program",
            desc: "10% / 5% / 2% 3-level commission",
            href: p("referral-program"),
            icon: Users,
            color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
          },
          {
            label: "Open KYC Center",
            desc: "Submit or track verification",
            href: "/kyc",
            icon: ShieldCheck,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
        ],
      },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    featuredTitle: "Personalized Risk Profiles",
    featuredDesc:
      "Match Conservative, Balanced, or Aggressive settings with your investment goals during onboarding.",
    featuredHref: p("risk-profiles"),
    featuredCta: "View Risk Profiles",
    columns: [
      {
        heading: "Guides & Research",
        links: [
          {
            label: "Risk Profiles & Onboarding",
            desc: "Conservative, Balanced, Aggressive",
            href: p("risk-profiles"),
            icon: Sliders,
            color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
          },
          {
            label: "Trading Academy",
            desc: "Leverage, copy & yield guides",
            href: p("trading-academy"),
            icon: BookOpen,
            color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Market Research",
            desc: "Macro, funding & strategy notes",
            href: p("market-research"),
            icon: BarChart3,
            color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
          },
        ],
      },
      {
        heading: "Support",
        links: [
          {
            label: "Help Center & FAQs",
            desc: "Deposits, 2FA, KYC & payouts",
            href: p("help-center"),
            icon: HelpCircle,
            color: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
          },
          {
            label: "Community",
            desc: "Trader discussions & updates",
            href: p("community"),
            icon: MessageSquare,
            color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
          },
        ],
      },
    ],
  },
];

const PORTFOLIO_LINKS: MegaLink[] = [
  {
    label: "Dashboard Overview",
    desc: "Balance, KPIs & quick actions",
    href: "/dashboard",
    icon: BarChart3,
    color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
  },
  {
    label: "Deposit History",
    desc: "Pending, approved & failed deposits",
    href: "/wallet/deposits",
    icon: ArrowDownToLine,
    color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    label: "Withdrawal History",
    desc: "Pending, approved & failed withdrawals",
    href: "/wallet/withdrawals",
    icon: ArrowUpFromLine,
    color: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
  {
    label: "Funds Log",
    desc: "Wallet cashflow In/Out ledger",
    href: "/wallet/logs",
    icon: List,
    color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
  },
  {
    label: "Transactions",
    desc: "Full audit trail with fees",
    href: "/transactions",
    icon: ArrowRightLeft,
    color: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  },
];

const WATCHLIST_LINKS: MegaLink[] = [
  {
    label: "Watchlist & Alerts",
    desc: "Starred pairs & alert tools",
    href: p("watchlist-alerts"),
    icon: Star,
    color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    label: "Market Overview",
    desc: "Search and star favourite pairs",
    href: "/markets",
    icon: Globe,
    color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
  },
  {
    label: "RealtimeTrade",
    desc: "Live signals on watched assets",
    href: "/subscriptions/realtime",
    icon: Radio,
    color: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
  },
];

const AVATAR_LINKS: MegaLink[] = [
  {
    label: "Profile",
    desc: "Trader bio & identity",
    href: "/profile",
    icon: User,
    color: "bg-blue-500/15 text-blue-500 dark:text-blue-400",
  },
  {
    label: "KYC Verification",
    desc: "Upgrade daily withdrawal tier",
    href: "/kyc",
    icon: ShieldCheck,
    color: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  },
  {
    label: "Settings",
    desc: "Preferences, 2FA & wallets",
    href: "/settings",
    icon: Settings,
    color: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
  },
];

export default function LandingNavbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>("trade");
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = (id: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMenu(id);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActiveMenu(null), 140);
  };

  const currentTop =
    TOP_DROPDOWNS.find((m) => m.id === activeMenu) || null;

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--ad-border)] bg-[var(--ad-topbar)] backdrop-blur-2xl"
      onMouseLeave={scheduleClose}
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-5 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_18px_rgba(34,211,238,0.25)]">
              <Sparkles size={18} className="text-cyan-600 dark:text-cyan-400" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[var(--ad-text)]">
              Admerce
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5">
            {TOP_DROPDOWNS.map((menu) => {
              const isOpen = activeMenu === menu.id;
              return (
                <div
                  key={menu.id}
                  className="relative"
                  onMouseEnter={() => open(menu.id)}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMenu(isOpen ? null : menu.id)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                      isOpen
                        ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
                        : "text-[var(--ad-text-soft)] hover:text-[var(--ad-text)] hover:bg-[var(--ad-hover)]"
                    }`}
                  >
                    {menu.label}
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Portfolio dropdown */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={() => open("portfolio")}
          >
            <button
              type="button"
              onClick={() =>
                setActiveMenu(activeMenu === "portfolio" ? null : "portfolio")
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeMenu === "portfolio"
                  ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
                  : "text-[var(--ad-text-soft)] hover:text-[var(--ad-text)] hover:bg-[var(--ad-hover)]"
              }`}
            >
              <PieChart size={15} className="text-cyan-500" />
              Portfolio
            </button>
          </div>

          {/* Watchlist dropdown */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={() => open("watchlist")}
          >
            <button
              type="button"
              onClick={() =>
                setActiveMenu(activeMenu === "watchlist" ? null : "watchlist")
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeMenu === "watchlist"
                  ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300"
                  : "text-[var(--ad-text-soft)] hover:text-[var(--ad-text)] hover:bg-[var(--ad-hover)]"
              }`}
            >
              <Star size={15} className="text-amber-500" />
              Watchlist
            </button>
          </div>

          {/* Search pill */}
          <div className="relative hidden md:block w-44 2xl:w-52">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ad-muted)]"
            />
            <input
              ref={searchRef}
              type="search"
              placeholder="Search"
              className="w-full bg-[var(--ad-input)] border border-[var(--ad-border)] rounded-xl pl-8 pr-9 py-2 text-xs text-[var(--ad-text)] placeholder-[var(--ad-muted-dim)] focus:outline-none focus:border-cyan-400"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-bold rounded bg-[var(--ad-border)] text-[var(--ad-muted)]">
              /
            </kbd>
          </div>

          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="p-2 rounded-xl border border-[var(--ad-border)] bg-[var(--ad-hover)] text-[var(--ad-text-soft)] hover:text-[var(--ad-text)] transition"
            aria-label="Toggle theme"
          >
            {mounted ? (
              resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />
            ) : (
              <div className="w-4 h-4" />
            )}
          </button>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-[0_0_18px_rgba(37,99,235,0.35)] transition"
          >
            <LogIn size={14} /> Log In
          </Link>

          <div
            className="relative hidden sm:block"
            onMouseEnter={() => open("avatar")}
          >
            <button
              type="button"
              onClick={() =>
                setActiveMenu(activeMenu === "avatar" ? null : "avatar")
              }
              className={`inline-flex items-center gap-1.5 p-1 pl-2 rounded-full border transition ${
                activeMenu === "avatar"
                  ? "border-cyan-400/50 bg-cyan-500/10"
                  : "border-[var(--ad-border-strong)] bg-[var(--ad-hover)]"
              }`}
            >
              <Menu size={14} className="text-[var(--ad-text-soft)]" />
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-[11px] font-extrabold text-black">
                A
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden p-2 rounded-xl bg-[var(--ad-hover)] border border-[var(--ad-border)] text-[var(--ad-text)]"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {currentTop && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onMouseEnter={() => {
              if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            }}
            className="hidden xl:block absolute left-1/2 -translate-x-1/2 top-[68px] w-[min(1120px,calc(100vw-3rem))] z-50"
          >
            <div className="rounded-3xl bg-[var(--ad-card-solid)] border border-[var(--ad-border-strong)] shadow-2xl p-6 backdrop-blur-2xl">
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-9 flex gap-6">
                  {currentTop.columns.map((col, idx) => (
                    <div
                      key={col.heading}
                      className={`flex-1 min-w-[200px] space-y-3 ${
                        idx < currentTop.columns.length - 1
                          ? "pr-5 border-r border-[var(--ad-border)]"
                          : ""
                      }`}
                    >
                      <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--ad-muted-dim)]">
                        {col.heading}
                      </p>
                      <div className="space-y-1.5">
                        {col.links.map((link) => {
                          const Icon = link.icon;
                          return (
                            <Link
                              key={link.label}
                              href={link.href}
                              onClick={() => setActiveMenu(null)}
                              className="flex items-start gap-3 p-2 rounded-2xl hover:bg-[var(--ad-hover)] transition group"
                            >
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${link.color} group-hover:scale-105 transition-transform`}
                              >
                                <Icon size={17} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[var(--ad-text)] leading-tight group-hover:text-cyan-600 dark:group-hover:text-cyan-300">
                                  {link.label}
                                </p>
                                {link.desc && (
                                  <p className="text-[11px] text-[var(--ad-muted)] leading-snug mt-0.5">
                                    {link.desc}
                                  </p>
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="col-span-3 pl-5 border-l border-[var(--ad-border)] flex flex-col justify-between">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/15 via-blue-600/10 to-violet-600/15 border border-cyan-500/20">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                      Admerce Focus
                    </p>
                    <h4 className="text-base font-extrabold text-[var(--ad-text)] mt-1">
                      {currentTop.featuredTitle}
                    </h4>
                    <p className="text-xs text-[var(--ad-muted)] mt-1.5 leading-relaxed">
                      {currentTop.featuredDesc}
                    </p>
                    <Link
                      href={currentTop.featuredHref}
                      onClick={() => setActiveMenu(null)}
                      className="inline-flex items-center gap-1.5 mt-4 px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold transition"
                    >
                      {currentTop.featuredCta} <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeMenu === "portfolio" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="hidden xl:block absolute right-44 top-[68px] w-80 z-50"
          >
            <div className="rounded-3xl bg-[var(--ad-card-solid)] border border-[var(--ad-border-strong)] shadow-2xl p-4 space-y-1.5">
              <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-[var(--ad-muted-dim)] border-b border-[var(--ad-border)]">
                Portfolio & Ledger
              </p>
              {PORTFOLIO_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setActiveMenu(null)}
                    className="flex items-start gap-3 p-2 rounded-xl hover:bg-[var(--ad-hover)] transition"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${link.color}`}
                    >
                      <Icon size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--ad-text)]">
                        {link.label}
                      </p>
                      <p className="text-[11px] text-[var(--ad-muted)]">
                        {link.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeMenu === "watchlist" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="hidden xl:block absolute right-24 top-[68px] w-72 z-50"
          >
            <div className="rounded-3xl bg-[var(--ad-card-solid)] border border-[var(--ad-border-strong)] shadow-2xl p-4 space-y-1.5">
              <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-widest text-[var(--ad-muted-dim)] border-b border-[var(--ad-border)]">
                Watchlist & Signals
              </p>
              {WATCHLIST_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setActiveMenu(null)}
                    className="flex items-start gap-3 p-2 rounded-xl hover:bg-[var(--ad-hover)] transition"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${link.color}`}
                    >
                      <Icon size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--ad-text)]">
                        {link.label}
                      </p>
                      <p className="text-[11px] text-[var(--ad-muted)]">
                        {link.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeMenu === "avatar" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="hidden xl:block absolute right-4 top-[68px] w-64 z-50"
          >
            <div className="rounded-3xl bg-[var(--ad-card-solid)] border border-[var(--ad-border-strong)] shadow-2xl p-4 space-y-1.5">
              {AVATAR_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setActiveMenu(null)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--ad-hover)] transition"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${link.color}`}
                    >
                      <Icon size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--ad-text)]">
                        {link.label}
                      </p>
                      <p className="text-[10px] text-[var(--ad-muted)]">
                        {link.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
              <div className="pt-2 border-t border-[var(--ad-border)] grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setActiveMenu(null)}
                  className="py-2 rounded-xl text-center text-xs font-bold bg-blue-600 text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setActiveMenu(null)}
                  className="py-2 rounded-xl text-center text-xs font-extrabold bg-cyan-400 text-black"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="xl:hidden overflow-hidden border-t border-[var(--ad-border)] bg-[var(--ad-card-solid)] max-h-[80vh] overflow-y-auto"
          >
            <div className="p-4 space-y-3">
              {TOP_DROPDOWNS.map((menu) => {
                const expanded = mobileSection === menu.id;
                const allLinks = menu.columns.flatMap((c) => c.links);
                return (
                  <div
                    key={menu.id}
                    className="rounded-2xl border border-[var(--ad-border)] bg-[var(--ad-hover)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMobileSection(expanded ? null : menu.id)
                      }
                      className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-[var(--ad-text)]"
                    >
                      {menu.label}
                      <ChevronDown
                        size={16}
                        className={expanded ? "rotate-180" : ""}
                      />
                    </button>
                    {expanded && (
                      <div className="px-3 pb-3 space-y-1">
                        {allLinks.map((link) => {
                          const Icon = link.icon;
                          return (
                            <Link
                              key={`${menu.id}-${link.label}`}
                              href={link.href}
                              onClick={() => setMobileOpen(false)}
                              className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[var(--ad-border)] transition"
                            >
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${link.color}`}
                              >
                                <Icon size={15} />
                              </div>
                              <span className="text-xs font-semibold text-[var(--ad-text)]">
                                {link.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 rounded-xl text-center text-xs font-bold bg-blue-600 text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 rounded-xl text-center text-xs font-extrabold bg-cyan-400 text-black"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}