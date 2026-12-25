"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  ShieldCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
  List,
  ArrowRightLeft,
  Users,
  Copy,
  CandlestickChart,
  History,
  TrendingUp,
  Settings,
  User,
  Bell,
  Sun,
  Moon,
  Menu,
  Search,
  MessageCircle,
  ChevronDown,
  LogOut,
  Sparkles,
  Home,
} from "lucide-react";
import { useLedger } from "@/lib/ledgerStore";
import { useAuth } from "@/lib/authStore";
import OnboardingModal from "@/components/OnboardingModal";

type SubItem = { label: string; href: string };
type NavItem = {
  label: string;
  href?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children?: SubItem[];
  matchPaths?: string[];
};

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/verify-otp",
  "/forgot-password",
  "/reset-password",
];

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Main Menu",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutGrid,
        matchPaths: ["/dashboard"],
      },
      { label: "KYC", href: "/kyc", icon: ShieldCheck, matchPaths: ["/kyc"] },
    ],
  },
  {
    title: "Funds",
    items: [
      {
        label: "Deposits",
        icon: ArrowDownToLine,
        matchPaths: ["/wallet/deposit", "/wallet/deposits"],
        children: [
          { label: "Deposit History", href: "/wallet/deposits" },
          { label: "New Deposit", href: "/wallet/deposit" },
          { label: "Pending Deposits", href: "/wallet/deposits/pending" },
          { label: "Approved Deposits", href: "/wallet/deposits/approved" },
          { label: "Failed Deposits", href: "/wallet/deposits/failed" },
        ],
      },
      {
        label: "Withdrawals",
        icon: ArrowUpFromLine,
        matchPaths: ["/wallet/withdraw", "/wallet/withdrawals"],
        children: [
          { label: "Withdrawal History", href: "/wallet/withdrawals" },
          { label: "New Withdrawal", href: "/wallet/withdraw" },
          { label: "Pending Withdrawals", href: "/wallet/withdrawals/pending" },
          {
            label: "Approved Withdrawals",
            href: "/wallet/withdrawals/approved",
          },
          { label: "Failed Withdrawals", href: "/wallet/withdrawals/failed" },
        ],
      },
      {
        label: "Funds Log",
        href: "/wallet/logs",
        icon: List,
        matchPaths: ["/wallet/logs"],
      },
      {
        label: "Transactions",
        href: "/transactions",
        icon: ArrowRightLeft,
        matchPaths: ["/transactions"],
      },
      {
        label: "Referrals",
        href: "/referrals",
        icon: Users,
        matchPaths: ["/referrals"],
      },
    ],
  },
  {
    title: "Trading",
    items: [
      {
        label: "Copy Experts",
        href: "/copy-experts",
        icon: Copy,
        matchPaths: ["/copy-experts"],
      },
      {
        label: "Markets",
        href: "/markets",
        icon: CandlestickChart,
        matchPaths: ["/markets"],
      },
      {
        label: "Trading History",
        href: "/trading-history",
        icon: History,
        matchPaths: ["/trading-history"],
      },
    ],
  },
  {
    title: "Subscriptions",
    items: [
      {
        label: "Subscriptions",
        icon: TrendingUp,
        matchPaths: ["/subscriptions"],
        children: [
          { label: "Subscriptions History", href: "/subscriptions" },
          { label: "New Subscription", href: "/subscriptions/new" },
          { label: "Subscription Earnings", href: "/subscriptions/earnings" },
          { label: "RealtimeTrade", href: "/subscriptions/realtime" },
        ],
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Profile",
        href: "/profile",
        icon: User,
        matchPaths: ["/profile"],
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        matchPaths: ["/settings"],
      },
    ],
  },
];

interface AccountSnapshot {
  displayName: string;
  email: string;
}

const ACCOUNT_KEY = "admerce_settings_v1";
const ACCOUNT_EVENT = "admerce-settings";
const defaultAccount: AccountSnapshot = {
  displayName: "Alex Trader",
  email: "alex@admerce.app",
};

let cachedAccountRaw: string | null = null;
let cachedAccount: AccountSnapshot = defaultAccount;

function getAccountSnapshot(): AccountSnapshot {
  if (typeof window === "undefined") return defaultAccount;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_KEY);
    if (raw !== cachedAccountRaw) {
      cachedAccountRaw = raw;
      if (!raw) {
        cachedAccount = defaultAccount;
      } else {
        const parsed = JSON.parse(raw) as Partial<AccountSnapshot>;
        cachedAccount = {
          displayName:
            typeof parsed.displayName === "string" && parsed.displayName.trim()
              ? parsed.displayName
              : defaultAccount.displayName,
          email:
            typeof parsed.email === "string" && parsed.email.trim()
              ? parsed.email
              : defaultAccount.email,
        };
      }
    }
    return cachedAccount;
  } catch {
    return defaultAccount;
  }
}

function getAccountServerSnapshot(): AccountSnapshot {
  return defaultAccount;
}

function subscribeAccount(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(ACCOUNT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ACCOUNT_EVENT, cb);
  };
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { ledger } = useLedger();
  const { auth, logoutUser } = useAuth();

  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOverrides, setMenuOverrides] = useState<Record<string, boolean>>(
    {}
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const account = useSyncExternalStore(
    subscribeAccount,
    getAccountSnapshot,
    getAccountServerSnapshot
  );

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Bypass sidebar/topbar/onboarding on landing & auth screens
  const isPublicRoute = PUBLIC_PATHS.some((p) =>
    p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`)
  );

  if (isPublicRoute) {
    return <>{children}</>;
  }

  const showLabels = expanded || mobileOpen;
  const displayName = auth.user?.name || account.displayName;
  const displayEmail = auth.user?.email || account.email;
  const initialLetter = (displayName || "A").slice(0, 1).toUpperCase();

  const handleLogout = () => {
    logoutUser();
    setUserOpen(false);
    router.push("/login");
  };

  const isPathActive = (item: NavItem): boolean => {
    if (item.matchPaths?.length) {
      return item.matchPaths.some((p) =>
        p === "/"
          ? pathname === "/"
          : pathname === p || pathname.startsWith(`${p}/`)
      );
    }
    if (!item.href) return false;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const isChildRouteActive = (item: NavItem): boolean => {
    if (!item.children?.length) return false;
    if (item.matchPaths?.length) {
      return item.matchPaths.some(
        (p) => pathname === p || pathname.startsWith(`${p}/`)
      );
    }
    return item.children.some(
      (c) => pathname === c.href || pathname.startsWith(`${c.href}/`)
    );
  };

  const isMenuOpen = (item: NavItem): boolean => {
    const override = menuOverrides[item.label];
    if (typeof override === "boolean") return override;
    return isChildRouteActive(item);
  };

  const handleParentClick = (item: NavItem) => {
    if (!item.children) return;
    if (!expanded && !mobileOpen) {
      setExpanded(true);
      setMenuOverrides((prev) => ({ ...prev, [item.label]: true }));
      return;
    }
    const currentlyOpen = isMenuOpen(item);
    setMenuOverrides((prev) => ({ ...prev, [item.label]: !currentlyOpen }));
  };

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex font-sans">
      <OnboardingModal />

      <motion.aside
        animate={{ width: mobileOpen ? 264 : expanded ? 264 : 76 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className={`fixed top-0 bottom-0 left-0 z-40 bg-[#0d111a]/95 backdrop-blur-2xl border-r border-white/10 flex flex-col overflow-hidden shadow-2xl max-md:w-[264px] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && window.innerWidth < 768) {
              setMobileOpen(false);
            } else {
              setExpanded((v) => !v);
            }
          }}
          className="h-16 flex items-center gap-3 px-4 border-b border-white/5 w-full text-left hover:bg-white/[0.03] transition-colors shrink-0"
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(34,211,238,0.25)]">
            <Sparkles size={18} className="text-cyan-400" />
          </div>
          <AnimatePresence>
            {showLabels && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="leading-tight whitespace-nowrap"
              >
                <p className="text-sm font-bold text-white tracking-tight">
                  Admerce
                </p>
                <p className="text-[11px] text-cyan-400">Crypto Brokerage</p>
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {showLabels ? (
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 whitespace-nowrap">
                  {group.title}
                </p>
              ) : (
                <div className="mx-auto w-6 h-px bg-white/10 my-2" />
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isParent = Boolean(item.children?.length);

                  if (isParent) {
                    const open = isMenuOpen(item);
                    const parentActive = isChildRouteActive(item);

                    return (
                      <div key={item.label} className="relative">
                        <button
                          type="button"
                          onClick={() => handleParentClick(item)}
                          title={item.label}
                          className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                            parentActive
                              ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                              : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon size={18} className="shrink-0" />
                            <AnimatePresence>
                              {showLabels && (
                                <motion.span
                                  initial={{ opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -6 }}
                                  className="whitespace-nowrap"
                                >
                                  {item.label}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </span>

                          {showLabels && (
                            <motion.span
                              animate={{ rotate: open ? 180 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ChevronDown
                                size={15}
                                className="text-slate-400"
                              />
                            </motion.span>
                          )}
                        </button>

                        <AnimatePresence initial={false}>
                          {showLabels && open && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden relative pl-8 pr-1 pt-1 space-y-1"
                            >
                              <span className="absolute left-[21px] top-1 bottom-2 w-px bg-white/10" />

                              {item.children!.map((child) => {
                                const childActive =
                                  child.href === "/subscriptions"
                                    ? pathname === "/subscriptions"
                                    : child.href === "/wallet/deposits"
                                    ? pathname === "/wallet/deposits"
                                    : child.href === "/wallet/withdrawals"
                                    ? pathname === "/wallet/withdrawals"
                                    : pathname === child.href;

                                return (
                                  <Link
                                    key={child.href}
                                    href={child.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                                      childActive
                                        ? "text-cyan-400 bg-cyan-500/10 font-semibold"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ring-2 ring-[#0d111a] ${
                                        childActive
                                          ? "bg-cyan-400"
                                          : "bg-white/25"
                                      }`}
                                    />
                                    <span className="whitespace-nowrap">
                                      {child.label}
                                    </span>
                                  </Link>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  const active = isPathActive(item);

                  return (
                    <Link
                      key={item.label}
                      href={item.href || "/dashboard"}
                      onClick={() => setMobileOpen(false)}
                      title={item.label}
                      className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Icon size={18} className="shrink-0" />
                      <AnimatePresence>
                        {showLabels && (
                          <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            className="whitespace-nowrap"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-white/5 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
            >
              <Home size={18} className="shrink-0" />
              {showLabels && (
                <span className="whitespace-nowrap">Landing Page</span>
              )}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={18} className="shrink-0" />
              {showLabels && <span className="whitespace-nowrap">Logout</span>}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {showLabels && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="p-4 border-t border-white/5 bg-white/[0.02] text-center"
            >
              <div className="w-10 h-10 mx-auto rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 font-bold text-sm mb-2">
                $
              </div>
              <p className="text-sm font-bold text-white">
                $
                {ledger.walletBalance.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Real Account - AD-9241254
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      <motion.div
        animate={{ paddingLeft: expanded ? 264 : 76 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="flex-1 min-w-0 flex flex-col max-md:!pl-0 min-h-screen"
      >
        <header className="sticky top-0 z-20 h-16 bg-[#0a0d14]/85 backdrop-blur-2xl border-b border-white/5 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 768) {
                  setMobileOpen((v) => !v);
                } else {
                  setExpanded((v) => !v);
                }
              }}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 shrink-0 transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <div className="relative flex-1 max-w-[340px] min-w-0">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                placeholder="Search here..."
                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
            >
              {mounted ? (
                theme === "dark" ? <Sun size={18} /> : <Moon size={18} />
              ) : (
                <div className="w-[18px] h-[18px]" />
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setUserOpen(false);
                }}
                className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/5 relative transition-colors"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 bg-[#11141d] border border-white/10 rounded-2xl shadow-2xl p-3 z-50"
                  >
                    <p className="text-xs font-semibold text-slate-300 pb-2 border-b border-white/5">
                      Notifications
                    </p>
                    <Link
                      href="/kyc"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-3 p-2.5 mt-2 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                        <ShieldCheck size={15} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          KYC Verification
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Complete identity verification to unlock withdrawals.
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setUserOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1.5 p-1 rounded-full hover:bg-white/5 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-xs font-bold text-black">
                  {initialLetter}
                </div>
                <ChevronDown
                  size={14}
                  className="text-slate-400 hidden sm:block"
                />
              </button>

              <AnimatePresence>
                {userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-56 bg-[#11141d] border border-white/10 rounded-2xl shadow-2xl py-2 z-50 text-sm"
                  >
                    <div className="px-3.5 py-2.5 border-b border-white/5">
                      <p className="font-semibold text-white truncate">
                        {displayName}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {displayEmail}
                      </p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <User size={15} /> Profile
                    </Link>
                    <Link
                      href="/kyc"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <ShieldCheck size={15} /> KYC Verification
                    </Link>
                    <Link
                      href="/wallet/logs"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <List size={15} /> Funds Log
                    </Link>
                    <Link
                      href="/transactions"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <History size={15} /> Transactions
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-300 hover:bg-white/5 hover:text-white"
                    >
                      <Settings size={15} /> Settings
                    </Link>
                    <div className="border-t border-white/5 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-rose-400 hover:bg-rose-500/10"
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-black font-bold px-4 py-3 rounded-full shadow-2xl shadow-cyan-500/25"
      >
        <MessageCircle size={18} />
        <span className="text-sm">Chat</span>
      </motion.button>
    </div>
  );
}