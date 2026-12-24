export type CategoryKey =
  | "forex"
  | "stocks"
  | "crypto"
  | "indices"
  | "commodities"
  | "hedge"
  | "futures";

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  forex: "Forex",
  stocks: "Stocks",
  crypto: "Crypto",
  indices: "Indices",
  commodities: "Commodities",
  hedge: "Hedge Funds",
  futures: "Futures",
};

export interface AssetGroup {
  label: string;
  options: string[];
}

export const BUY_ASSETS: Record<CategoryKey, AssetGroup> = {
  forex: {
    label: "Currency",
    options: [
      "EURUSD", "EURJPY", "USDJPY", "USDCAD", "AUDUSD", "AUDJPY", "NZDUSD",
      "GBPUSD", "GBPJPY", "USDCHF", "EURCHF", "EURAUD", "EURGBP", "EURNZD",
      "EURCAD", "AUDCAD", "AUDNZD", "GBPCAD", "GBPCHF", "NZDJPY", "USDZAR",
      "USDNOK", "USDSGD", "USDMXN", "USDSEK", "EURSEK", "EURNOK", "CHFJPY",
      "CADJPY", "NZDCHF", "NZDCAD", "SGDJPY", "USDKRW", "USDHKD", "AUDSGD",
      "EURCZK", "EURPLN", "GBPNZD", "GBPAUD", "EURTRY",
    ],
  },
  crypto: {
    label: "Crypto-Currency",
    options: [
      "BTC/USD", "ETH/USD", "BCH/USD", "XRP/USD", "LTC/USD", "ETH/BTC",
      "ADA/USD", "DOT/USD", "BNB/USD", "SOL/USD", "DOGE/USD", "SHIB/USD",
      "MATIC/USD", "AVAX/USD", "ATOM/USD", "LINK/USD", "UNI/USD", "XLM/USD",
      "TRX/USD", "NEAR/USD", "ALGO/USD", "FTM/USD", "EGLD/USD", "HBAR/USD",
      "VET/USD", "SAND/USD", "AXS/USD", "MANA/USD", "ICP/USD", "FIL/USD",
      "XTZ/USD", "THETA/USD", "RUNE/USD", "ZIL/USD", "ENJ/USD", "GRT/USD",
      "1INCH/USD", "BAT/USD", "CHZ/USD", "COMP/USD", "YFI/USD", "CRV/USD",
      "ZRX/USD", "AAVE/USD", "KSM/USD", "CELO/USD", "OMG/USD", "QTUM/USD",
      "DASH/USD", "SNX/USD", "REN/USD", "LRC/USD", "KAVA/USD", "BAL/USD",
      "ANKR/USD", "CAKE/USD", "SRM/USD", "FTT/USD", "GALA/USD", "FLOW/USD",
      "WAVES/USD", "HOT/USD", "RSR/USD", "STMX/USD", "DYDX/USD", "PERP/USD",
      "CVC/USD", "SC/USD", "BNT/USD", "XEM/USD", "IOST/USD", "ZEN/USD",
      "STORJ/USD", "AR/USD", "SUSHI/USD", "MKR/USD", "NANO/USD", "RLC/USD",
      "XEC/USD", "OCEAN/USD", "KDA/USD", "PHA/USD", "BTG/USD",
    ],
  },
  futures: {
    label: "Crypto Futures (PERPETUAL)",
    options: [
      "BTCUSDT.PERP", "ETHUSDT.PERP", "BNBUSDT.PERP", "SOLUSDT.PERP",
      "XRPUSDT.PERP", "DOGEUSDT.PERP", "ADAUSDT.PERP", "AVAXUSDT.PERP",
      "DOTUSDT.PERP", "MATICUSDT.PERP", "LINKUSDT.PERP", "LTCUSDT.PERP",
      "BCHUSDT.PERP", "ATOMUSDT.PERP", "UNIUSDT.PERP", "ICPUSDT.PERP",
      "FILUSDT.PERP", "APTUSDT.PERP", "ARBUSDT.PERP", "OPUSDT.PERP",
      "INJUSDT.PERP", "SUIUSDT.PERP", "PEPEUSDT.PERP", "BONKUSDT.PERP",
      "STXUSDT.PERP", "NEARUSDT.PERP", "AAVEUSDT.PERP", "XMRUSDT.PERP",
      "ETCUSDT.PERP", "GALAUSDT.PERP",
    ],
  },
  stocks: {
    label: "Stocks",
    options: [
      "CITI", "SNAP", "EA", "MSFT", "CSCO", "GOOG", "FB", "SBUX", "INTC",
      "AAPL", "AMZN", "TSLA", "NFLX", "NVDA", "BA", "DIS", "AMD", "NKE",
      "ADBE", "BABA", "JPM", "XOM", "V", "MA", "KO", "PEP", "WMT", "T",
      "UNH", "PG", "MRK", "PFE", "LLY", "CVX", "ORCL", "IBM", "QCOM",
      "MMM", "HON", "GE", "GS", "COST", "LMT", "CAT", "DHR", "UPS", "LOW",
      "BKNG", "SPGI", "RTX", "MO", "FDX", "F", "GM", "OKLO", "ASST",
      "SUIG", "ALTS", "VVPR", "ZONE", "STKE", "SBET", "ETHZ", "BMNR",
      "$CCCX", "$BBAI", "$HIVE", "$CIFR", "$IREN", "$OPEN",
    ],
  },
  indices: {
    label: "Indices",
    options: [
      "SPX500USD/USD", "MXX/USD", "XAX/USD", "INDEX:STI/USD", "DJI/USD",
      "NASDAQ100/USD", "FTSE100/USD", "DAX/USD", "CAC40/USD", "HSI/USD",
      "NIKKEI225/USD", "ASX200/USD", "BSE/USD", "SSE/USD", "TSX/USD",
      "IBEX35/USD", "EUROSTOXX50/USD", "KOSPI/USD", "SENSEX/USD",
      "RTSI/USD", "NIFTY50/USD", "BOVESPA/USD", "TA35/USD", "OMXS30/USD",
      "FTSEMIB/USD", "IDXCOMPOSITE/USD", "TADAWUL/USD", "AEX/USD",
      "SMI/USD", "ESZ2025", "NQZ2025", "S&P 500 ETF",
    ],
  },
  commodities: {
    label: "Commodities",
    options: [
      "GOLD/USD", "RB1!/USD", "USOIL/USD", "SILVER/USD", "NGAS/USD",
      "PLATINUM/USD", "COPPER/USD", "PALLADIUM/USD", "CORN/USD",
      "SOYBEAN/USD", "WHEAT/USD", "COFFEE/USD", "SUGAR/USD", "COTTON/USD",
      "COCOA/USD", "LIVE_CATTLE/USD", "LEAN_HOGS/USD", "NATURAL_GAS/USD",
      "HEATING_OIL/USD", "BRENT_OIL/USD", "NICKEL/USD", "ALUMINUM/USD",
      "ZINC/USD", "IRON_ORE/USD",
    ],
  },
  hedge: {
    label: "Hedge",
    options: ["LAND", "REAL-ESTATE", "STOCKS", "DERIVATIVES", "CURRENCIES"],
  },
};

export const SELL_ASSETS: Record<CategoryKey, AssetGroup> = {
  forex: {
    label: "Currency",
    options: [
      "EUR/USD", "EUR/JPY", "USD/JPY", "USD/CAD", "AUD/USD", "AUD/JPY",
      "NZD/USD", "GBP/USD", "GBP/JPY", "USD/CHF", "EUR/GBP", "EUR/CHF",
      "EUR/AUD", "EUR/NZD", "GBP/CAD", "GBP/AUD", "AUD/CAD", "CAD/JPY",
      "NZD/JPY", "CHF/JPY", "NZD/CAD", "AUD/NZD", "GBP/CHF", "USD/MXN",
      "USD/TRY", "USD/ZAR", "USD/SGD", "EUR/CAD", "USD/HKD", "USD/CNY",
      "USD/SEK", "USD/NOK", "USD/PLN", "USD/DKK", "USD/INR", "EUR/SEK",
      "EUR/NOK", "EUR/PLN", "EUR/DKK", "EUR/HUF", "GBP/NZD", "CAD/CHF",
      "NZD/CHF", "AUD/SGD", "AUD/TRY", "GBP/SGD", "EUR/TRY", "AUD/PLN",
      "NZD/HKD", "GBP/HKD", "CHF/SGD", "SGD/JPY", "SGD/CHF",
    ],
  },
  crypto: BUY_ASSETS.crypto,
  futures: {
    label: "Crypto Futures (PERPETUAL)",
    options: [
      "BTCUSDT PERP", "ETHUSDT PERP", "BNBUSDT PERP", "SOLUSDT PERP",
      "XRPUSDT PERP", "DOGEUSDT PERP", "ADAUSDT PERP", "AVAXUSDT PERP",
      "DOTUSDT PERP", "TRXUSDT PERP", "MATICUSDT PERP", "LINKUSDT PERP",
      "TONUSDT PERP", "NEARUSDT PERP", "UNIUSDT PERP", "APTUSDT PERP",
      "INJUSDT PERP", "SUIUSDT PERP", "OPUSDT PERP", "AAVEUSDT PERP",
      "ATOMUSDT PERP", "FILUSDT PERP", "HBARUSDT PERP", "IMXUSDT PERP",
      "LTCUSDT PERP", "ARBUSDT PERP", "RNDRUSDT PERP", "GALAUSDT PERP",
      "FTMUSDT PERP", "PEPEUSDT PERP",
    ],
  },
  stocks: BUY_ASSETS.stocks,
  indices: BUY_ASSETS.indices,
  commodities: {
    label: "Commodities",
    options: [
      "XAU/USD", "RB1!/USD", "USOIL/USD", "SILVER/USD", "NGAS/USD",
      "PLATINUM/USD", "COPPER/USD", "PALLADIUM/USD", "CORN/USD",
      "SOYBEAN/USD", "WHEAT/USD", "COFFEE/USD", "SUGAR/USD", "COTTON/USD",
      "COCOA/USD", "LIVE_CATTLE/USD", "LEAN_HOGS/USD", "NATURAL_GAS/USD",
      "HEATING_OIL/USD", "BRENT_OIL/USD", "NICKEL/USD", "ALUMINUM/USD",
      "ZINC/USD", "IRON_ORE/USD",
    ],
  },
  hedge: BUY_ASSETS.hedge,
};

export const DURATIONS: string[] = [
  "1 Minutes",
  "5 Minutes",
  "15 Minutes",
  "30 Minutes",
  "60 Minutes",
  "4 Hours",
  "1 Days",
  "2 Days",
  "7 Days",
];