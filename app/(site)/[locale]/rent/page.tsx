import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/lib/i18n";
import { byDeal } from "@/lib/listings";
import Explorer from "@/components/Explorer";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";
type SP = { q?: string; district?: string; beds?: string; min?: string; max?: string };
const num = (v?: string) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const m = await getMessages(locale);
  const listings = await byDeal("rent");
  return (
    <>
      <PageHeader eyebrow={m.dealType.rent} title={m.pages.rentTitle} sub={m.pages.rentSub} />
      <div className="mx-auto max-w-[var(--container-page)] px-4 py-12">
        <Explorer listings={listings} deal="rent" locale={locale} m={m}
          initial={{ q: sp.q, district: sp.district, beds: num(sp.beds), min: num(sp.min), max: num(sp.max) }} />
      </div>
    </>
  );
}
