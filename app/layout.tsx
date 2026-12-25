import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Admerce — Institutional Crypto Brokerage",
  description:
    "Trade crypto, forex, commodities and indices with verified copy experts and real-time yield subscriptions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased bg-[#0a0d14] text-slate-100">
        <Suspense fallback={<div className="min-h-screen bg-[#070a10]" />}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}