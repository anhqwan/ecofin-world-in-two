import { useEffect, useState } from "react";

const TZ = "Asia/Ho_Chi_Minh";
const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...opts });
const dateTime = fmt({
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const timeOnly = fmt({ hour: "2-digit", minute: "2-digit", hour12: false });
const longDate = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Deterministic on server and client (fixed timezone), so no hydration mismatch. */
export const absTime = (iso: string) => `${dateTime.format(new Date(iso))} GMT+7`;
export const clockTime = (iso: string) => `${timeOnly.format(new Date(iso))} GMT+7`;
export const longDay = (iso: string) => longDate.format(new Date(iso));

export function relTime(iso: string, now: number): string {
  const m = Math.round((now - Date.parse(iso)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}

/** Current time, only after hydration (null during SSR) and ticking each minute. */
export function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  return now;
}
