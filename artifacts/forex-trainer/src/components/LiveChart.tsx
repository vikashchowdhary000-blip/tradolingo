import React, { useEffect, useRef } from "react";

interface LiveChartProps {
  symbol?: string;
  interval?: string;
  height?: number | string;
  className?: string;
}

export default function LiveChart({
  symbol = "OANDA:XAUUSD",
  interval = "60",
  height = 480,
  className = "",
}: LiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      gridColor: "rgba(74, 222, 128, 0.04)",
      allow_symbol_change: false,
      calendar: false,
      hide_side_toolbar: true,
      withdateranges: true,
      save_image: false,
      backgroundColor: "rgba(6, 13, 6, 1)",
      support_host: "https://www.tradingview.com",
    });

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [symbol, interval]);

  // height="100%" requires the parent to have an explicit height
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
