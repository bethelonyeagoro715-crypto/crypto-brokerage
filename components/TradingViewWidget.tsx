"use client";

import { useEffect, useRef } from "react";

interface Props {
  scriptSrc: string;
  config: Record<string, unknown>;
  className?: string;
}

export default function TradingViewWidget({
  scriptSrc,
  config,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    container.innerHTML = "";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    container.appendChild(widget);

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.innerHTML = JSON.stringify(config);
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [scriptSrc, config]);

  return (
    <div
      ref={ref}
      className={`tradingview-widget-container w-full ${className}`}
    />
  );
}