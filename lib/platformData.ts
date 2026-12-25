export type PlatformCategory =
  | "Trade"
  | "Copy Trading"
  | "Yield Vaults"
  | "Brokerage"
  | "Learn & Support";

export interface PlatformPageMeta {
  slug: string;
  title: string;
  category: PlatformCategory;
  subtitle: string;
  badge: string;
  highlights: string[];
}

export const PLATFORM_PAGES: PlatformPageMeta[] = [
  // Trade
  {
    slug: "market-overview",
    title: "Market Overview",
    category: "Trade",
    subtitle:
      "Live multi-asset coverage across Crypto, Forex, Commodities, and Indices with live price telemetry and sparklines.",
    badge: "Multi-Asset",
    highlights: ["Crypto majors & alts", "Forex pairs", "Gold & Oil", "Global indices"],
  },
  {
    slug: "quick-trade",
    title: "Quick Trade Terminal",
    category: "Trade",
    subtitle:
      "Execute instant BUY or SELL orders with configurable duration and up to 25x leverage directly from your unified wallet.",
    badge: "Up to 25x",
    highlights: ["Sub-second execution", "0.5% transparent fee", "Auto-ledger logging", "Stop/pause anytime"],
  },
  {
    slug: "spot-multi-asset",
    title: "Spot & Multi-Asset Coverage",
    category: "Trade",
    subtitle:
      "Trade cryptocurrency pairs alongside major FX, precious metals, energy commodities, and index baskets from one balance.",
    badge: "5 Asset Classes",
    highlights: ["Crypto spot", "Forex majors", "XAU/USD & USOIL", "SPX500 / NAS100"],
  },
  {
    slug: "leveraged-contracts",
    title: "Leveraged Contracts",
    category: "Trade",
    subtitle:
      "Scale exposure with 1x–25x leverage, clear margin requirements, and real-time mark-to-market PnL telemetry.",
    badge: "1x – 25x",
    highlights: ["Adjustable leverage slider", "Instant fee preview", "Wallet balance guard", "History audit trail"],
  },
  {
    slug: "watchlist-alerts",
    title: "Watchlist & Price Alerts",
    category: "Trade",
    subtitle:
      "Star favourite pairs, track 24h ranges, and filter markets by top gainers, losers, or your saved watchlist.",
    badge: "Live Watch",
    highlights: ["Local star sync", "Top gainers filter", "Live 2.5s pulse", "Search by symbol"],
  },
  {
    slug: "profit-calculator",
    title: "Leverage & Profit Calculator",
    category: "Trade",
    subtitle:
      "Estimate position size, execution fees, and projected return scenarios before placing a Quick Trade.",
    badge: "Simulator",
    highlights: ["Fee impact preview", "Leverage projection", "Risk preset profiles", "Instant math"],
  },

  // Copy Trading
  {
    slug: "copy-experts-hub",
    title: "Copy Experts Hub",
    category: "Copy Trading",
    subtitle:
      "Browse verified lead traders across Macro, Quant Futures, ETH Scalping, Altcoin Swing, and DeFi strategies.",
    badge: "Verified Traders",
    highlights: ["ROI & win-rate metrics", "Max drawdown stats", "Min allocation guard", "Fee transparency"],
  },
  {
    slug: "copy-leaderboard",
    title: "Strategy Leaderboard",
    category: "Copy Trading",
    subtitle:
      "Compare top copy-trading experts by 30-day ROI, win rate, copiers count, and risk classification.",
    badge: "Top Performers",
    highlights: ["Low/Medium/High risk tiers", "Win rate ranking", "AUM & copiers", "Live PnL tracking"],
  },
  {
    slug: "copy-mechanics",
    title: "How Auto-Mirroring Works",
    category: "Copy Trading",
    subtitle:
      "Your capital stays in your wallet while Admerce mirrors a chosen expert's trades proportionally to your allocation.",
    badge: "Auto-Mirror",
    highlights: ["Proportional sizing", "Pause / resume control", "Stop anytime", "Profit-share fee only on gains"],
  },
  {
    slug: "copy-risk-fees",
    title: "Copy Risk & Fees",
    category: "Copy Trading",
    subtitle:
      "Understand profit-share fees (10%–20%), drawdown profiles, and how to diversify allocations across multiple experts.",
    badge: "Risk Disclosure",
    highlights: ["Performance fee clarity", "Drawdown limits", "Multi-expert spread", "Capital protection controls"],
  },

  // Yield Vaults
  {
    slug: "all-yield-vaults",
    title: "All Yield Vaults",
    category: "Yield Vaults",
    subtitle:
      "Managed yield subscriptions ranging from stablecoin pools to high-yield perpetual funding arbitrage.",
    badge: "8% – 18.4% APY",
    highlights: ["6 managed strategies", "Flexible & locked cycles", "Real-time accrual", "One-click claim"],
  },
  {
    slug: "vault-btc",
    title: "BTC Yield Vault",
    category: "Yield Vaults",
    subtitle:
      "Bitcoin-backed yield strategy targeting 12.5% APY through funding capture and structured covered-call premiums.",
    badge: "12.5% APY",
    highlights: ["BTC-backed", "30-day cycle", "Auto-compound option", "Min $500 allocation"],
  },
  {
    slug: "vault-usdt",
    title: "USDT Stable Pool",
    category: "Yield Vaults",
    subtitle:
      "Low-volatility stablecoin yield targeting 8.2% APY with daily accrual and flexible redemption.",
    badge: "8.2% APY",
    highlights: ["Stablecoin principal", "Flexible lock", "Daily accrual", "Min $100 allocation"],
  },
  {
    slug: "vault-eth",
    title: "ETH Growth Strategy",
    category: "Yield Vaults",
    subtitle:
      "Ethereum staking and liquid restaking strategy targeting 10.4% APY with compounding validator rewards.",
    badge: "10.4% APY",
    highlights: ["Validator rewards", "14-day cycle", "ETH native", "Min $300 allocation"],
  },
  {
    slug: "vault-sol",
    title: "SOL High-Yield",
    category: "Yield Vaults",
    subtitle:
      "High-throughput Solana validator and ecosystem incentive vault targeting 15.0% APY.",
    badge: "15.0% APY",
    highlights: ["High APY", "Validator + MEV", "30-day cycle", "Min $250 allocation"],
  },
  {
    slug: "yield-calculator",
    title: "Yield Calculator",
    category: "Yield Vaults",
    subtitle:
      "Select a risk profile and capital amount to preview blended APY, monthly payouts, and yearly yield.",
    badge: "Simulator",
    highlights: ["Conservative / Balanced / Aggressive", "Monthly & yearly projections", "Drawdown estimates", "Matches onboarding"],
  },

  // Brokerage
  {
    slug: "why-admerce",
    title: "Why Admerce",
    category: "Brokerage",
    subtitle:
      "One unified brokerage combining Quick Trade, Copy Experts, Yield Vaults, KYC tiers, and dual-ledger auditing.",
    badge: "Platform Overview",
    highlights: ["All-in-one architecture", "Real-time ledger sync", "Dark & light themes", "Institutional UX"],
  },
  {
    slug: "kyc-tiers",
    title: "KYC Tiers & Withdrawal Limits",
    category: "Brokerage",
    subtitle:
      "Progressive identity verification from Tier 0 ($0/day) to Tier 3 (Institutional unlimited).",
    badge: "Tier 0 – 3",
    highlights: ["Tier 1: $5k/day", "Tier 2: $50k/day", "Tier 3: Unlimited", "2FA-protected payouts"],
  },
  {
    slug: "funding-guide",
    title: "Deposits & Withdrawals Guide",
    category: "Brokerage",
    subtitle:
      "Fund via crypto QR or bank/card channels, then manage pending, approved, and failed requests with full status clarity.",
    badge: "Instant Settlement",
    highlights: ["Crypto & fiat rails", "Network fee estimates", "Approval workflow", "Full audit history"],
  },
  {
    slug: "dual-ledger",
    title: "Dual-Ledger Transparency",
    category: "Brokerage",
    subtitle:
      "Separate wallet cashflow (Funds Log) from full account audit trail (Transactions) covering trades, fees, referrals, and earnings.",
    badge: "Option B Ledger",
    highlights: ["Running balance after each move", "Fee itemization", "Reference IDs", "Exportable history"],
  },
  {
    slug: "referral-program",
    title: "Referral & Affiliate Program",
    category: "Brokerage",
    subtitle:
      "Earn 10% / 5% / 2% three-level recurring commissions with instant credit to your wallet balance.",
    badge: "3-Level Network",
    highlights: ["Instant invite link", "Commission ledger", "Active/pending tracking", "Wallet auto-credit"],
  },

  // Learn & Support
  {
    slug: "risk-profiles",
    title: "Risk Profiles & Onboarding",
    category: "Learn & Support",
    subtitle:
      "Personalize Admerce with Conservative, Balanced, or Aggressive profiles and Grow Wealth, Monthly Income, or Capital Preservation goals.",
    badge: "Personalization",
    highlights: ["Risk profile setup", "Investment goal matching", "Auto-popup until complete", "Change anytime"],
  },
  {
    slug: "trading-academy",
    title: "Trading Academy",
    category: "Learn & Support",
    subtitle:
      "Step-by-step guides covering Quick Trade leverage, copy-trading drawdowns, subscription APY mechanics, and KYC compliance.",
    badge: "Guides",
    highlights: ["Leverage basics", "Copy vs Yield", "Risk management", "Ledger interpretation"],
  },
  {
    slug: "market-research",
    title: "Admerce Market Research",
    category: "Learn & Support",
    subtitle:
      "Macro commentary on crypto momentum, funding rates, gold hedges, and yield strategy adjustments.",
    badge: "Insights",
    highlights: ["Weekly momentum notes", "Yield environment updates", "Copy strategy reviews", "Risk alerts"],
  },
  {
    slug: "help-center",
    title: "Help Center & FAQs",
    category: "Learn & Support",
    subtitle:
      "Answers on deposits, withdrawals, 2FA, KYC verification, copy trading pauses, and subscription yield claims.",
    badge: "Support",
    highlights: ["Account recovery", "Funding troubleshooting", "Fee explanations", "KYC document checklist"],
  },
  {
    slug: "community",
    title: "Community",
    category: "Learn & Support",
    subtitle:
      "Connect with Admerce traders, share copy strategy insights, and follow platform announcements.",
    badge: "Community",
    highlights: ["Trader discussions", "Release notes", "Referral partnerships", "Events & webinars"],
  },
];

export function getPlatformMeta(slug: string): PlatformPageMeta {
  return (
    PLATFORM_PAGES.find((p) => p.slug === slug) || PLATFORM_PAGES[0]
  );
}