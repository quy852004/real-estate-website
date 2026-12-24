import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Phone, Mail, MapPin, MessageCircle, Facebook, Send } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/lib/i18n";
import { readListings, relatedTo } from "@/lib/listings";
import { formatPrice, localizedField, t, youtubeId } from "@/lib/format";
import Gallery from "@/components/Gallery";
import FavoriteButton from "@/components/FavoriteButton";
import ListingCard, { Badge } from "@/components/ListingCard";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Detail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const m = await getMessages(locale);
  const all = await readListings();
  const l = all.find((x) => x.id === id);
  if (!l) notFound();
  const related = relatedTo(l, all);
  const yt = l.video ? youtubeId(l.video) : null;
  const L = m.listing;
  const specs: [string, string][] = [
    [L.area, `${l.area} ${m.units.sqm}`],
    ...(l.bedrooms
      ? ([
          [t(L.bedrooms, { count: l.bedrooms }), ""],
          [t(L.bathrooms, { count: l.bathrooms }), ""],
        ] as [string, string][])
      : []),
    [L.furnishing, m.furnishing[l.furnishing]],
  ];
  return (
    <div className="mx-auto max-w-[var(--container-page)] px-4 py-10">
      <Link
        href={`/${locale}/${l.dealType}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
        <ChevronLeft size={16} />
        {L.backToList}
      </Link>
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <Gallery
            images={l.images}
            label={L.gallery}
          />
          <div>
            <div className="flex flex-wrap gap-1.5">
              <Badge>{m.dealType[l.dealType]}</Badge>
              <Badge>{m.propertyType[l.propertyType]}</Badge>
              {l.featured && <Badge>{L.featured}</Badge>}
              {l.sample && <Badge>{L.sample}</Badge>}
            </div>
            <h1 className="font-display mt-3 text-[2rem] font-semibold leading-tight sm:text-[2.5rem]">{localizedField(l, locale, "title")}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-muted">
              <MapPin size={16} />
              {localizedField(l, locale, "address")}, {l.district}, {l.city}
            </p>
          </div>
          <section>
            <h2 className="mb-2 text-lg font-semibold">{L.description}</h2>
            <p className="max-w-[68ch] whitespace-pre-line">{localizedField(l, locale, "description")}</p>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold">{L.amenities}</h2>
            {l.amenities.length ? (
              <ul className="flex flex-wrap gap-2">
                {l.amenities.map((a) => (
                  <li
                    key={a}
                    className="rounded-full border border-border-strong px-3 py-1 text-sm">
                    {m.amenity[a]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{L.noAmenities}</p>
            )}
          </section>
          {l.video && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">{L.video}</h2>
              {yt ? (
                <iframe
                  title={L.video}
                  src={`https://www.youtube-nocookie.com/embed/${yt}`}
                  allowFullScreen
                  className="aspect-video w-full rounded-md border border-border"
                />
              ) : (
                <video
                  controls
                  src={l.video}
                  className="aspect-video w-full rounded-md border border-border glass"
                />
              )}
            </section>
          )}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-border glass p-6">
            <p className="text-sm text-muted">{L.price}</p>
            <p className="text-[2rem] font-semibold tabular-nums">
              {formatPrice(l.price, locale, m)}
              {l.dealType === "rent" && <span className="ml-1 text-base font-normal text-muted">{m.units.perMonth}</span>}
            </p>
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              {specs.map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 h-52 w-full overflow-hidden rounded-xl border border-border bg-lavender/40">
              <iframe
                title={`${localizedField(l, locale, "title")} - Map`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent([l.address, l.district, l.city].filter(Boolean).join(", "))}&z=14&ie=UTF8&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={`tel:${l.contact.phone.replace(/\s/g, "")}`}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
                <Phone size={16} />
              </a>
              <a
                href={`mailto:${l.contact.email}`}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
                <Mail size={16} />
              </a>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${l.address}, ${l.district}, ${l.city}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
                <MapPin size={16} />
              </a>
              <FavoriteButton
                id={l.id}
                addLabel={m.favorites.add}
                removeLabel={m.favorites.remove}
              />
            </div>
          </div>
          <div className="rounded-md border border-border glass p-6 text-sm">
            <h2 className="mb-2 text-lg font-semibold">
              {L.contact} - {l.contact.name}
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <a
                href={`tel:${l.contact.phone.replace(/\s/g, "")}`}
                className="hover:text-primary">
                <Phone
                  size={14}
                  className="mr-2 inline"
                />
                <span className="font-semibold">Phone:</span> {l.contact.phone}
              </a>
              <a
                href={`mailto:${l.contact.email}`}
                className="hover:text-primary">
                <Mail
                  size={14}
                  className="mr-2 inline"
                />
                <span className="font-semibold">Email:</span> {l.contact.email}
              </a>
              <a
                href={SITE.whatsapp}
                className="hover:text-primary"
                target="_blank"
                rel="noopener noreferrer">
                <MessageCircle
                  size={14}
                  className="mr-2 inline"
                />
                <span className="font-semibold">WhatsApp:</span> {l.contact.phone}
              </a>
              <a
                href={SITE.zalo}
                className="inline-flex items-center gap-2 hover:text-primary"
                target="_blank"
                rel="noopener noreferrer">
                <MessageCircle size={14} />
                <span className="font-semibold">Zalo:</span> {l.contact.phone}
              </a>
              <a
                href={SITE.facebook}
                className="inline-flex items-center gap-2 hover:text-primary"
                target="_blank"
                rel="noopener noreferrer">
                <Facebook size={14} />
                <span className="font-semibold">Facebook:</span> {l.contact.name}
              </a>
              <a
                href={SITE.telegram}
                className="inline-flex items-center gap-2 hover:text-primary"
                target="_blank"
                rel="noopener noreferrer">
                <Send size={14} />
                <span className="font-semibold">Telegram:</span> {l.contact.name}
              </a>
            </div>
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">{L.related}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ListingCard
                key={r.id}
                l={r}
                locale={locale}
                m={m}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
