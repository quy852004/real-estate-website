import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";

/** Địa chỉ gốc của website (đặt SITE_URL trong .env nếu đổi tên miền). */
export const SITE_URL = (process.env.SITE_URL || "https://danangdom.com").replace(/\/$/, "");
export const abs = (p: string) => `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;

export const OG_LOCALE: Record<Locale, string> = { vi: "vi_VN", en: "en_US", ru: "ru_RU", zh: "zh_CN", ko: "ko_KR" };

/** Liên kết chuẩn (canonical) + hreflang cho từng phiên bản ngôn ngữ của một trang. */
export function alternates(locale: Locale, path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = abs(`/${l}${path}`);
  languages["x-default"] = abs(`/vi${path}`);
  return { canonical: abs(`/${locale}${path}`), languages };
}

export function pageMetadata(o: { locale: Locale; path: string; title: string; description: string; image?: string; absoluteTitle?: boolean }): Metadata {
  const url = abs(`/${o.locale}${o.path}`);
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: alternates(o.locale, o.path),
    openGraph: {
      title: o.title, description: o.description, url, type: "website", locale: OG_LOCALE[o.locale],
      images: o.image ? [{ url: o.image }] : [{ url: abs("/og-image.png"), width: 1200, height: 630 }],
    },
  };
}

/** Chuỗi JSON-LD an toàn để nhúng vào <script>. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
