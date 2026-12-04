import type { Lang } from "./context";

const TZ = "Asia/Ho_Chi_Minh";

const makeFmt = (locale: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: TZ, ...opts });

const dt = {
  vi: makeFmt("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }),
  en: makeFmt("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }),
};

const clock = {
  vi: makeFmt("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }),
  en: makeFmt("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }),
};

const day = {
  vi: makeFmt("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  en: makeFmt("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
};

export const formatAbsTime = (iso: string, lang: Lang) => `${dt[lang].format(new Date(iso))} GMT+7`;

export const formatClockTime = (iso: string, lang: Lang) =>
  `${clock[lang].format(new Date(iso))} GMT+7`;

export const formatLongDay = (iso: string, lang: Lang) => day[lang].format(new Date(iso));

export function formatRelTime(iso: string, now: number, lang: Lang): string {
  const m = Math.round((now - Date.parse(iso)) / 60000);
  if (lang === "vi") {
    if (m < 1) return "vừa xong";
    if (m < 60) return `${m} phút trước`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} giờ trước`;
    const d = Math.round(h / 24);
    return `${d} ngày trước`;
  }
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}
