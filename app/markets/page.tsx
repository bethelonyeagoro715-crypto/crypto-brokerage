"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search, ChevronRight, Star, ArrowUpDown } from "lucide-react";
import { mockCryptos } from "@/lib/mockData";

type SortKey = "name" | "price" | "change";

// --- Watchlist external store (fixes react-hooks/set-state-in-effect) ---
const WATCHLIST_KEY = "watchlist";
const EMPTY_WATCHLIST: string[] = [];

let cachedRaw: string | null = null;
let cachedWatchlist: string[] = EMPTY_WATCHLIST;

function getWatchlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_WATCHLIST;
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedWatchlist = raw ? JSON.parse(raw) : EMPTY_WATCHLIST;
    }
    return cachedWatchlist;
  } catch {
    return EMPTY_WATCHLIST;
  }
}

function getServerWatchlistSnapshot(): string[] {
  return EMPTY_WATCHLIST;
}

function subscribeWatchlist(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("watchlist-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("watchlist-change", callback);
  };
}

function updateWatchlist(next: string[]) {
  cachedRaw = JSON.stringify(next);
  cachedWatchlist = next;
  window.localStorage.setItem(WATCHLIST_KEY, cachedRaw);
  window.dispatchEvent(new Event("watchlist-change"));
}

export default function Markets() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortKey>("price");
  const [sortDesc, setSortDesc] = useState(true);
  const [coins, setCoins] = useState(mockCryptos);

  const favorites = useSyncExternalStore(
    subscribeWatchlist,
    getWatchlistSnapshot,
    getServerWatchlistSnapshot
  );

  const filters = ["All", "BTC", "ETH", "USDT", "Watchlist"];

  // Simulated live price ticks (async callback — lint-safe)
  useEffect(() => {
    const interval = setInterval(() => {
      setCoins((prev) =>
        prev.map((c) => {
          const delta = (Math.random() - 0.5) * 0.004; // ±0.2%
          const newPrice = Math.max(0.01, c.price * (1 + delta));
          const newChange = Number((c.change + delta * 100).toFixed(2));
          return {
            ...c,
            price: Number(newPrice.toFixed(2)),
            change: newChange,
          };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    updateWatchlist(next);
  };

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortDesc(true);
    }
  };

  const filteredCryptos = coins
    .filter((crypto) => {
      const matchesSearch =
        crypto.name.toLowerCase().includes(search.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Watchlist"
          ? favorites.includes(crypto.id)
          : crypto.symbol === activeFilter);

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const dir = sortDesc ? -1 : 1;
      if (sortBy === "name") return a.name.localeCompare(b.name) * dir;
      if (sortBy === "price") return (a.price - b.price) * dir;
      return (a.change - b.change) * dir;
    });

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
          Markets
        </h1>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search coins..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111]/60 backdrop-blur-xl border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
          />
        </div>

        {/* Filters + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeFilter === filter
                    ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                    : "bg-[#111]/60 text-gray-300 border border-white/10 hover:bg-white/5"
                }`}
              >
                {filter === "Watchlist"
                  ? `★ Watchlist (${favorites.length})`
                  : filter}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            {(["name", "price", "change"] as SortKey[]).map((key) => (
              <button
                key={key}
                onClick={() => toggleSort(key)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#111]/60 text-gray-300 border border-white/10 hover:bg-white/5 capitalize"
              >
                {key}
                <ArrowUpDown
                  size={12}
                  className={sortBy === key ? "text-cyan-400" : "text-gray-500"}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Coin List */}
      <div className="bg-[#111]/60 backdrop-blur-2xl rounded-3xl p-2 border border-white/5 shadow-2xl">
        {filteredCryptos.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            No coins found.
          </div>
        ) : (
          filteredCryptos.map((crypto, index) => (
            <div
              key={crypto.id}
              className={`flex justify-between items-center p-4 ${
                index !== filteredCryptos.length - 1
                  ? "border-b border-white/5"
                  : ""
              } hover:bg-white/5 transition rounded-2xl`}
            >
              <Link
                href={`/trade?symbol=${crypto.symbol}`}
                className="flex items-center gap-4 flex-1 min-w-0"
              >
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white font-bold text-xl shrink-0">
                  {crypto.icon}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-lg truncate">
                    {crypto.name}
                  </h4>
                  <p className="text-sm text-gray-400">{crypto.symbol}</p>
                </div>
              </Link>

              <div className="flex items-center gap-3 md:gap-4">
                <button
                  onClick={() => toggleFavorite(crypto.id)}
                  className="p-2 rounded-full hover:bg-white/10 transition"
                  aria-label="Toggle watchlist"
                >
                  <Star
                    size={18}
                    className={
                      favorites.includes(crypto.id)
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-500"
                    }
                  />
                </button>

                <Link
                  href={`/trade?symbol=${crypto.symbol}`}
                  className="text-right flex items-center gap-4"
                >
                  <div>
                    <h4 className="font-bold text-white text-lg">
                      ${crypto.price.toLocaleString()}
                    </h4>
                    <p
                      className={`text-sm font-semibold ${
                        crypto.change >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {crypto.change >= 0 ? "+" : ""}
                      {crypto.change}%
                    </p>
                  </div>
                  <ChevronRight className="text-gray-500 hidden md:block" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}