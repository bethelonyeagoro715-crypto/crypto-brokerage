"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function TradeContent() {
  const params = useSearchParams();
  const symbol = params.get("symbol") || "BTC";
  return <div className="p-8 text-white">Trading {symbol}...</div>;
}

export default function TradePage() {
  return (
    <Suspense fallback={<div className="p-8 text-white">Loading...</div>}>
      <TradeContent />
    </Suspense>
  );
}