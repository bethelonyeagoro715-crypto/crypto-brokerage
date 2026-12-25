import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Admerce — Institutional Crypto Brokerage",
  description:
    "Trade crypto, forex, commodities and indices with institutional execution, verified copy trading, and real-time yield subscriptions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased bg-[#070a10] text-slate-100 selection:bg-cyan-400 selection:text-black">
        {children}
      </body>
    </html>
  );
}