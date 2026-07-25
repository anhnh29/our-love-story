"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Live "how long we've been together" counter. The ticking digits carry
 * `suppressHydrationWarning` because the server render and the first client
 * render land on slightly different clocks; the interval then keeps them in sync.
 */
export function AnniversaryCounter({ start }: { start: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const diff = Math.max(0, now - start);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  const units = [
    { value: String(days), label: "ngày", lead: true },
    { value: pad(hours), label: "giờ", lead: false },
    { value: pad(minutes), label: "phút", lead: false },
    { value: pad(seconds), label: "giây", lead: false },
  ];

  return (
    <div className="relative z-10 flex flex-wrap justify-center gap-2.5 sm:gap-5">
      {units.map((u, i) => (
        <div
          key={u.label}
          className={`card min-w-[72px] px-4 py-4 sm:min-w-[120px] sm:px-7 sm:py-7 ${
            i === 0 ? "animate-tick" : ""
          }`}
        >
          <div
            className={`font-display text-3xl font-bold leading-none sm:text-6xl ${
              u.lead ? "text-coral" : "text-coral-soft"
            }`}
            suppressHydrationWarning
          >
            {u.value}
          </div>
          <div className="mt-1.5 text-[13px] font-bold text-ink-soft">
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
