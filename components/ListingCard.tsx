import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import type { Listing } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/lib/i18n";
import { formatPrice, localizedField, t } from "@/lib/format";
import FavoriteButton from "./FavoriteButton";

export const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full bg-lavender px-2.5 py-0.5 text-xs font-medium text-lavender-ink">{children}</span>
);

export default function ListingCard({ l, locale, m }: { l: Listing; locale: Locale; m: Messages }) {
  const href = `/${locale}/listing/${l.id}`;
  const status = l.dealType === "rent" ? m.listing.statusRent : m.listing.statusSale;
  const specs = [`${l.area} ${m.units.sqm}`, l.bedrooms > 0 && t(m.listing.bedrooms, { count: l.bedrooms }), l.bathrooms > 0 && t(m.listing.bathrooms, { count: l.bathrooms })].filter(Boolean);
  return (
    <article className="light-surface group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_32px_-22px_rgb(14_34_51/0.5)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-22px_rgb(14_34_51/0.6)]">
      <div className="relative">
        <img src={l.images[0]} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
        <div className="card-scrim absolute inset-x-0 bottom-0 h-20" />
        <span className="absolute left-4 top-4 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-[#0e2233]">
          {l.featured ? m.listing.featured : m.propertyType[l.propertyType]}
        </span>
        <FavoriteButton id={l.id} addLabel={m.favorites.add} removeLabel={m.favorites.remove} className="absolute right-4 top-4" />
        <span className="absolute bottom-3 left-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">{status}</span>
      </div>
      <div className="space-y-3 p-5">
        <p className="flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} />{l.district}, {l.city}</p>
        <h3 className="font-display text-[1.375rem] font-semibold leading-snug">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:text-primary">{localizedField(l, locale, "title")}</Link>
        </h3>
        <p className="text-sm text-muted">{specs.join(" · ")}</p>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <p className="text-xl font-semibold tabular-nums text-primary">
            {formatPrice(l.price, locale, m)}
            {l.dealType === "rent" && <span className="ml-1 text-sm font-normal text-muted">{m.units.perMonth}</span>}
          </p>
          <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border border-border-strong text-primary transition group-hover:bg-primary group-hover:text-on-primary"><ArrowRight size={18} /></span>
        </div>
      </div>
    </article>
  );
}
