import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/lib/i18n";
import { Owner, Contact, Intro } from "@/components/HomeSections";

export const dynamic = "force-dynamic";

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = await getMessages(locale);
  return (
    <>
      <Owner m={m} first />
      <Contact m={m} />
      <Intro m={m} />
    </>
  );
}
