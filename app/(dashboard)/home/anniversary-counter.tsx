"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Add `n` calendar months to a date, clamping the day (e.g. Jan 31 → Feb 28). */
function addMonths(date: Date, n: number): Date {
  const day = date.getDate();
  const r = new Date(date);
  r.setDate(1);
  r.setMonth(r.getMonth() + n);
  const lastDay = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
  r.setDate(Math.min(day, lastDay));
  return r;
}

/**
 * Calendar-aware "months / days / hours" elapsed between two instants. Months
 * vary in length, so this counts whole calendar months first, then the leftover
 * days and hours from that anchor — not a naive division.
 */
function monthsDaysHours(startMs: number, nowMs: number) {
  const start = new Date(startMs);
  const now = new Date(nowMs);
  if (now.getTime() <= start.getTime()) return { months: 0, days: 0, hours: 0 };

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  let anchor = addMonths(start, months);
  if (anchor.getTime() > now.getTime()) {
    months -= 1;
    anchor = addMonths(start, months);
  }

  const rem = now.getTime() - anchor.getTime();
  const days = Math.floor(rem / 86_400_000);
  const hours = Math.floor((rem % 86_400_000) / 3_600_000);
  return { months, days, hours };
}

/**
 * Live "how long we've been together" counter. The ticking digits carry
 * `suppressHydrationWarning` because the server render and the first client
 * render land on slightly different clocks; the interval then keeps them in sync.
 */
export function AnniversaryCounter({ start }: { start: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // Smallest unit shown is hours, so a per-minute tick is plenty.
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const { months, days, hours } = monthsDaysHours(start, now);

  const units = [
    { value: String(months), label: "tháng", lead: true },
    { value: String(days), label: "ngày", lead: false },
    { value: pad(hours), label: "giờ", lead: false },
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
