import type { Locale } from "@/i18n/config";
import type { Messages } from "./i18n";
import type { Listing, ListingText } from "./types";

export const t = (s: string, vars: Record<string, string | number> = {}) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

export function localizedField(l: Listing, locale: Locale, field: keyof ListingText): string {
  if (locale === "vi") return l[field];
  const val = l.translations?.[locale]?.[field];
  return val && val.trim() ? val : l[field];
}

const TAG: Record<Locale, string> = { vi: "vi-VN", en: "en-US", ru: "ru-RU", zh: "zh-CN", ko: "ko-KR" };

export function formatPrice(vnd: number, locale: Locale, m: Messages): string {
  const u = m.units;
  const [val, unit] = vnd >= 1e9 ? [vnd / 1e9, u.billion] : vnd >= 1e6 ? [vnd / 1e6, u.million] : [vnd, ""];
  const num = new Intl.NumberFormat(TAG[locale], { maximumFractionDigits: 1 }).format(val);
  return locale === "vi" ? `${num} ${unit}`.trim() : `${num}${unit} ₫`;
}

export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}
