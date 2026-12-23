import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { readListings } from "@/lib/listings";
import { abs } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = (await readListings()).filter((l) => !l.sample); // tin mẫu không đưa vào sitemap
  const langs = (path: string) => Object.fromEntries(locales.map((l) => [l, abs(`/${l}${path}`)]));
  const out: MetadataRoute.Sitemap = [];
  for (const p of ["", "/rent", "/sale", "/about"]) {
    for (const l of locales) {
      out.push({ url: abs(`/${l}${p}`), changeFrequency: p === "" ? "daily" : "weekly", priority: p === "" ? 1 : 0.8, alternates: { languages: langs(p) } });
    }
  }
  for (const li of listings) {
    for (const l of locales) {
      out.push({ url: abs(`/${l}/listing/${li.id}`), lastModified: li.createdAt, changeFrequency: "weekly", priority: 0.6, alternates: { languages: langs(`/listing/${li.id}`) } });
    }
  }
  return out;
}
