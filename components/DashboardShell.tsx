"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  LayoutGrid,
  Wallet,
  DollarSign,
  Landmark,
  List,
  Copy,
  Repeat,
  History,
  MessageCircle,
} from "lucide-react";

const navGroups = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutGrid },
      { label: "Connect Wallet", href: "/wallet/connect", icon: Wallet },
    ],
  },
  {
    title: "FUNDS",
    items: [
      { label: "New Deposit", href: "/wallet/deposit", icon: DollarSign },
      { label: "Withdraw Funds", href: "/wallet/withdraw", icon: Landmark },
      { label: "Funds Log", href: "/wallet/logs", icon: List },
    ],
  },
  {
    title: "TRADING",
    items: [
      { label: "Copy Experts", href: "/copy-experts", icon: Copy },
      { label: "Markets", href: "/markets", icon: Repeat },
      { label: "Trading History", href: "/trading-history", icon: History },
    ],
  },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white flex">
      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 bg-[#0f1219] border-r border-white/5 transition-all duration-300 flex flex-col ${
          open ? "w-64" : "w-16"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/5 gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shrink-0">
            <span className="text-emerald-400 font-bold text-sm">A</span>
          </div>
          {open && (
            <div className="leading-tight">
              <p className="text-sm font-bold text-white">Optima Sync</p>
              <p className="text-[11px] text-gray-400">Capital</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              {open && (
                <p className="px-3 mb-2 text-[10px] font-semibold tracking-wider text-gray-500">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                        active
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                      title={item.label}
                    >
                      <item.icon size={18} className="shrink-0" />
                      {open && <span className="whitespace-nowrap">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-white/5 bg-[#0b0d12]/80 backdrop-blur-xl flex items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={() => setOpen((v) => !v)}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="relative max-w-md w-full hidden sm:block">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                placeholder="Search here..."
                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg">🇺🇸</span>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/5"
            >
              <Sun size={18} />
            </button>
            <button className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/5">
              <Bell size={18} />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center text-xs font-bold text-black">
              J
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
      </div>

      {/* Floating Chat */}
      <button className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 rounded-full shadow-2xl">
        <MessageCircle size={18} />
        <span className="text-sm font-semibold">Chat</span>
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[10px] flex items-center justify-center font-bold">
          1
        </span>
      </button>
    </div>
  );
}