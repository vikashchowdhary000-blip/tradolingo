import React, { useEffect, useRef } from "react";

const STUDY_MAP: Record<string, string> = {
  RSI:  "RSI@tv-basicstudies",
  MACD: "MACD@tv-basicstudies",
  EMA:  "MAExp@tv-basicstudies",
  SMA:  "MA@tv-basicstudies",
  BB:   "BB@tv-basicstudies",
  VWAP: "VWAP@tv-basicstudies",
};

interface LiveChartProps {
  symbol?:    string;
  interval?:  string;
  height?:    number | string;
  className?: string;
  studies?:   string[];
}

export default function LiveChart({
  symbol   = "OANDA:XAUUSD",
  interval = "60",
  height   = 480,
  className = "",
  studies  = [],
}: LiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const studyIds = studies
      .map(s => STUDY_MAP[s.toUpperCase()] ?? null)
      .filter(Boolean) as string[];

    const wrapper = document.createElement("div");
    wrapper.className = "tradingview-widget-container__widget";
    wrapper.style.cssText = "width:100%;height:100%;";
    container.appendChild(wrapper);

    const script = document.createElement("script");
    script.src   = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type  = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize:            true,
      symbol,
      interval,
      timezone:            "Etc/UTC",
      theme:               "dark",
      style:               "1",
      locale:              "en",
      gridColor:           "rgba(74, 222, 128, 0.04)",
      allow_symbol_change: true,
      calendar:            false,
      hide_side_toolbar:   false,
      withdateranges:      true,
      save_image:          false,
      hide_top_toolbar:    false,
      backgroundColor:     "rgba(4, 12, 26, 1)",
      support_host:        "https://www.tradingview.com",
      ...(studyIds.length > 0 && { studies: studyIds }),
    });

    container.appendChild(script);
    return () => { container.innerHTML = ""; };
  }, [symbol, interval, studies.join(",")]);

  const style: React.CSSProperties =
    height === "100%"
      ? { height: "100%", width: "100%", display: "block" }
      : { height, width: "100%", display: "block" };

  return (
    <div
      ref={containerRef}
      className={`tradingview-widget-container ${className}`}
      style={style}
    />
  );
}
