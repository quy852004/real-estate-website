import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { logoSrc } from "@/lib/brand";
import { getMessages } from "@/lib/i18n";
import { readListings } from "@/lib/listings";
import { abs, jsonLd, SITE_URL } from "@/lib/seo";
import { Hero, Featured, Band, Owner, Contact, Intro } from "@/components/HomeSections";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = await getMessages(locale);
  const listings = await readListings();
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: m.site.name,
      alternateName: "Bất Động Sản Đà Nẵng - Phuoc Le",
      url: SITE_URL,
    },
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      name: m.site.name,
      description: m.meta.description,
      url: abs(`/${locale}`),
      logo: abs(logoSrc()),
      image: abs("/og-image.png"),
      areaServed: { "@type": "City", name: "Đà Nẵng" },
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <Hero locale={locale} m={m} listings={listings} />
      <Featured locale={locale} m={m} listings={listings} />
      <Band locale={locale} m={m} />
      <Owner m={m} />
      <Contact m={m} />
      <Intro m={m} />
    </>
  );
}
