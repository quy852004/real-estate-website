import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/lib/i18n";
import { readListings } from "@/lib/listings";
import FavoritesList from "@/components/FavoritesList";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = await getMessages(locale);
  return (
    <>
      <PageHeader eyebrow={m.site.tagline} title={m.favorites.title} sub={m.pages.favoritesSub} />
      <div className="mx-auto max-w-[var(--container-page)] px-4 py-12">
        <FavoritesList listings={await readListings()} locale={locale} m={m} />
      </div>
    </>
  );
}
