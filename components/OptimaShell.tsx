"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  Wallet,
  DollarSign,
  Landmark,
  AlignLeft,
  Copy,
  Repeat,
  History,
  TrendingUp,
  ArrowUpCircle,
  Bell,
  Sun,
  Moon,
  Menu,
  Search,
  MessageCircle,
  ChevronDown,
  LogOut,
  Users,
  User,
  Shield,
  HelpCircle,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutGrid },
      { label: "Connect Wallet", href: "/wallet/connect", icon: Wallet },
    ],
  },
  {
    title: "Funds",
    items: [
      { label: "New Deposit", href: "/wallet/deposit", icon: DollarSign },
      { label: "Withdraw Funds", href: "/wallet/withdraw", icon: Landmark },
      { label: "Funds Log", href: "/wallet/logs", icon: AlignLeft },
    ],
  },
  {
    title: "Trading",
    items: [
      { label: "Copy Experts", href: "/copy-experts", icon: Copy },
      { label: "Markets", href: "/markets", icon: Repeat },
      { label: "Trading History", href: "/trading-history", icon: History },
    ],
  },
  {
    title: "Earn Revenue",
    items: [
      { label: "My Plans", href: "/plans", icon: TrendingUp },
      { label: "Upgrade Account", href: "/upgrade", icon: ArrowUpCircle },
    ],
  },
  {
    title: "Signals",
    items: [
      { label: "Purchase Signals", href: "/signals", icon: TrendingUp },
      { label: "My Signals", href: "/my-signals", icon: AlignLeft },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: User },
      { label: "My Affiliates", href: "/affiliates", icon: Users },
    ],
  },
];

function OptimaLogo({ compact }: { compact: boolean }) {
  return (
    <div className="flex items-center gap-2.5 overflow-hidden">
      {/* Green sprout mark matching OptimaSync Capital */}
      <div className="w-9 h-9 rounded-xl bg-[#0e1118] border border-[#35b972]/40 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(53,185,114,0.25)]">
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 28V15M16 15C16 9.5 11 6 5 6c0 5.5 4 9.5 11 9ZM16 15c0-5.5 5-9 11-9 0 5.5-4 9.5-11 9Z"
            stroke="#35b972"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <AnimatePresence>
        {!compact && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
            className="leading-tight whitespace-nowrap"
          >
            <p className="text-[15px] font-extrabold tracking-tight text-white">
              Optima Sync
            </p>
            <p className="text-[11px] font-medium text-[#35b972] -mt-0.5">
              Capital
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function OptimaShell({
  children,
}: {
  children: React.ReactNode;
}) {
  // Desktop starts collapsed as icon rail; tapping expands words + icons
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return true;
    const saved = localStorage.getItem("siteTheme");
    return saved ? saved === "dark" : true;
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const pathname = usePathname();

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("siteTheme", next ? "dark" : "light");
  };

  const showLabels = expanded || mobileOpen;

  return (
    <div className="min-h-screen bg-[var(--os-page)] text-[var(--os-text)] flex">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: mobileOpen ? 260 : expanded ? 260 : 74 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className={`
          fixed top-0 bottom-0 left-0 z-40
          bg-[#141824] border-r border-[#333547]
          flex flex-col overflow-hidden shadow-2xl
          max-md:w-[260px]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Brand row */}
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth < 768) setMobileOpen(false);
            else setExpanded((v) => !v);
          }}
          className="h-16 flex items-center px-3.5 border-b border-[#262a3b] w-full text-left hover:bg-white/[0.03] transition-colors shrink-0"
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          <OptimaLogo compact={!showLabels} />
        </button>

        {/* Nav groups */}
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {showLabels ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6d7690] whitespace-nowrap"
                >
                  {group.title}
                </motion.p>
              ) : (
                <div className="mx-auto w-7 h-px bg-[#333547] my-2" />
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={item.label}
                      className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-[#1b2237] text-[#4f8cff]"
                          : "text-[#c7cde0] hover:text-white hover:bg-white/[0.04]"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#4f8cff]" />
                      )}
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

          {/* Logout */}
          <div className="pt-2 border-t border-[#262a3b]">
            <Link
              href="/logout"
              title="Logout"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#c7cde0] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={18} className="shrink-0" />
              {showLabels && <span className="whitespace-nowrap">Logout</span>}
            </Link>
          </div>
        </div>

        {/* Bottom real account box (expanded only) */}
        <AnimatePresence>
          {showLabels && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-4 border-t border-[#262a3b] text-center shrink-0"
            >
              <div className="w-11 h-11 mx-auto rounded-full bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-400 font-bold text-sm mb-2">
                $
              </div>
              <h5 className="text-sm font-bold text-white">$0.00</h5>
              <p className="text-[11px] text-[#8b93a7] mt-0.5">
                Real Account - TP-9241254167
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* Mobile backdrop */}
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

      {/* Main wrapper — shifts with sidebar so Topbar never clips */}
      <motion.div
        animate={{ paddingLeft: expanded ? 260 : 74 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="flex-1 min-w-0 flex flex-col max-md:!pl-0 min-h-screen"
      >
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-[#0b0d12]/90 backdrop-blur-xl border-b border-[#262a3b] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => {
                if (window.innerWidth < 768) setMobileOpen((v) => !v);
                else setExpanded((v) => !v);
              }}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 shrink-0 transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <div className="relative flex-1 max-w-[340px] min-w-0">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                placeholder="Search here..."
                className="w-full bg-[#161b26] border border-[#262a3b] rounded-full py-2 pl-9 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#35b972] transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* US Flag */}
            <button
              type="button"
              className="w-7 h-7 rounded-full overflow-hidden border border-[#333547] shrink-0"
              aria-label="Language"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://flagcdn.com/w40/us.png"
                alt="US"
                className="w-full h-full object-cover"
              />
            </button>

            {/* Theme */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setUserOpen(false);
                }}
                className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/5 relative transition-colors"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#35b972]" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 bg-[#151821] border border-[#333547] rounded-2xl shadow-2xl p-3 z-50"
                  >
                    <div className="pb-2 border-b border-[#262a3b]">
                      <span className="text-xs font-semibold text-gray-300">
                        Notifications
                      </span>
                    </div>
                    <Link
                      href="/verify-account"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-3 p-2.5 mt-2 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                        <User size={15} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          KYC Verification
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          You are required to do a KYC account verification.
                        </p>
                        <span className="text-[11px] text-[#35b972] font-semibold">
                          Verify Now
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Avatar */}
            <div className="relative">
              <button
                onClick={() => {
                  setUserOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1.5 p-1 rounded-full hover:bg-white/5 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#35b972] to-[#1e5f45] flex items-center justify-center text-xs font-bold text-white shadow">
                  J
                </div>
                <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
              </button>

              <AnimatePresence>
                {userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-60 bg-[#151821] border border-[#333547] rounded-2xl shadow-2xl py-2 z-50 text-sm"
                  >
                    <div className="px-3.5 py-2.5 border-b border-[#262a3b]">
                      <p className="font-semibold text-white">jsdfs</p>
                      <p className="text-xs text-gray-400">Trader Account</p>
                    </div>
                    {[
                      { label: "Profile", href: "/profile", icon: User },
                      { label: "Earning", href: "/wallet/logs", icon: Wallet },
                      { label: "Account Settings", href: "/profile", icon: Shield },
                      { label: "Security", href: "/profile", icon: Shield },
                      { label: "Help Center", href: "/contact", icon: HelpCircle },
                    ].map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        <item.icon size={15} />
                        {item.label}
                      </Link>
                    ))}
                    <div className="border-t border-[#262a3b] mt-1 pt-1">
                      <Link
                        href="/logout"
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut size={15} />
                        Logout
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 p-4 md:p-6">{children}</main>

        {/* Footer */}
        <footer className="border-t border-[#262a3b] bg-[#0b0d12] px-6 py-3.5 text-xs text-[#8b93a7] flex justify-between">
          <span>© {new Date().getFullYear()} OptimaSync Capital</span>
          <span className="hidden sm:inline">All Rights Reserved.</span>
        </footer>
      </motion.div>

      {/* Floating Chat pill */}
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-3 rounded-full shadow-2xl shadow-blue-600/30"
      >
        <MessageCircle size={18} />
        <span className="text-sm font-semibold">Chat</span>
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#f43f5e] text-[10px] flex items-center justify-center font-bold">
          1
        </span>
        <span className="absolute bottom-1 left-1 w-2.5 h-2.5 rounded-full bg-[#35b972] border-2 border-[#2563eb]" />
      </motion.button>
    </div>
  );
}