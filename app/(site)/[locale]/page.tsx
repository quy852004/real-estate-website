import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/lib/i18n";
import { readListings } from "@/lib/listings";
import { Hero, Featured, Band, Owner, Contact, Intro } from "@/components/HomeSections";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = await getMessages(locale);
  const listings = await readListings();
  return (
    <>
      <Hero locale={locale} m={m} listings={listings} />
      <Featured locale={locale} m={m} listings={listings} />
      <Band locale={locale} m={m} />
      <Owner m={m} />
      <Contact m={m} />
      <Intro m={m} />
    </>
  );
}
