"use client";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/lib/i18n";
import { t } from "@/lib/format";
import { useFavorites } from "@/lib/favorites";
import ListingCard from "./ListingCard";

export default function FavoritesList({ listings, locale, m }: { listings: Listing[]; locale: Locale; m: Messages }) {
  const { ids } = useFavorites();
  const saved = listings.filter((l) => ids.includes(l.id));
  if (!saved.length) return (
    <div className="rounded-md border border-border glass p-10 text-center">
      <p className="font-medium">{m.favorites.empty}</p>
      <p className="mt-1 text-sm text-muted">{m.favorites.emptyHint}</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link href={`/${locale}/rent`} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover">{m.nav.rent}</Link>
        <Link href={`/${locale}/sale`} className="rounded-full border border-border-strong px-5 py-2.5 text-sm font-semibold hover:bg-white/70">{m.nav.sale}</Link>
      </div>
    </div>
  );
  return (
    <>
      <p className="mb-4 text-sm text-muted">{t(m.favorites.count, { count: saved.length })} · {m.favorites.note}</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{saved.map((l) => <ListingCard key={l.id} l={l} locale={locale} m={m} />)}</div>
    </>
  );
}
