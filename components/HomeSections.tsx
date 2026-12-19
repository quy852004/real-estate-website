import Link from "next/link";
import { Check, ArrowRight, UserCheck, ShieldCheck, FileText, Languages, Phone, Mail, MessageCircle } from "lucide-react";
import type { Messages } from "@/lib/i18n";
import type { Locale } from "@/i18n/config";
import { heroSrc, bandSrc } from "@/lib/backdrop";
import { DISTRICTS } from "@/lib/districts";
import { SITE } from "@/lib/site";
import type { Listing } from "@/lib/types";
import HeroSearch from "./HeroSearch";
import ListingCard from "./ListingCard";
import Portrait from "./Portrait";

const wrap = "mx-auto max-w-[var(--container-page)] px-4";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.2em] text-accent";
const pillLink =
  "inline-flex h-11 items-center gap-2 rounded-full border border-border-strong px-5 text-sm font-medium transition hover:bg-lavender";

/** 1. Hero kiểu tg-rent: nền ảnh tối, 6 quận, khung tìm nhà */
export function Hero({ locale, m, listings }: { locale: Locale; m: Messages; listings: Listing[] }) {
  const h = m.home;
  const districts = DISTRICTS.map((d) => ({ ...d, count: listings.filter((l) => l.district === d.name).length }));
  return (
    <section className="dark-surface relative isolate overflow-hidden bg-navy-deep">
      <img
        src={heroSrc()}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="hero-shade absolute inset-0 -z-10" />
      <HeroSearch
        locale={locale}
        m={m}
        districts={districts}>
        <p className={eyebrow}>{h.eyebrow}</p>
        <h1 className="font-display mt-4 max-w-2xl text-[2.5rem] font-semibold leading-[1.1] sm:text-[3.5rem]">
          {h.heroTitle} <span className="italic text-accent">{h.heroAccent}</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">{h.heroSub}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {h.chips.map((c) => (
            <li
              key={c}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white/[0.06] px-4 py-2 text-sm">
              <Check
                size={14}
                className="text-accent"
              />
              {c}
            </li>
          ))}
        </ul>
      </HeroSearch>
    </section>
  );
}

/** 2. Bất động sản nổi bật (nền sáng) */
export function Featured({ locale, m, listings }: { locale: Locale; m: Messages; listings: Listing[] }) {
  const h = m.home;
  const sorted = [...listings.filter((l) => l.featured), ...listings.filter((l) => !l.featured)].slice(0, 6);
  return (
    <section className="py-20">
      <div className={wrap}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={eyebrow}>{h.featuredEyebrow}</p>
            <h2 className="font-display mt-3 text-[2rem] font-semibold leading-tight sm:text-[2.75rem]">{h.featuredTitle}</h2>
            <p className="mt-2 max-w-xl text-muted">{h.featuredSub}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/${locale}/rent`}
              className={pillLink}>
              {h.viewRent} <ArrowRight size={16} />
            </Link>
            <Link
              href={`/${locale}/sale`}
              className={pillLink}>
              {h.viewSale} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((l) => (
            <ListingCard
              key={l.id}
              l={l}
              locale={locale}
              m={m}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** 3. Dải hình ảnh / slogan, chuyển dần sang nền navy của phần giới thiệu */
export function Band({ locale, m }: { locale: Locale; m: Messages }) {
  const h = m.home;
  return (
    <section className="dark-surface relative isolate overflow-hidden bg-navy">
      <img
        src={bandSrc()}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="band-shade absolute inset-0 -z-10" />
      <div className={`${wrap} flex min-h-[460px] flex-col justify-end gap-8 pb-16 pt-24 md:flex-row md:items-end md:justify-between`}>
        <blockquote className="font-display glass max-w-md rounded-2xl border border-border p-7 text-[1.75rem] leading-snug">
          {h.bandTitle}
        </blockquote>
        <div className="md:text-right">
          <p className="font-display text-[2.5rem] font-semibold tracking-wide text-gold sm:text-[3.25rem]">{h.bandTag}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted">{h.bandSub}</p>
          <Link
            href={`/${locale}/sale`}
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
            {h.bandCta} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** 4a. Về chủ trang (nền navy) */
export function Owner({ m, first = false }: { m: Messages; first?: boolean }) {
  const o = m.owner;
  return (
    <section className={`dark-surface bg-navy pb-20 ${first ? "pt-16" : "pt-4"}`}>
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1fr_300px]`}>
        <div>
          <p className={eyebrow}>{o.eyebrow}</p>
          <h2 className="font-display mt-4 text-[3rem] font-semibold leading-none sm:text-[4rem]">{SITE.name}</h2>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{o.role}</p>
          <p className="mt-6 max-w-[62ch] text-lg text-muted">{o.bio}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {o.tags.map((tg) => (
              <li
                key={tg}
                className="rounded-full border border-border px-4 py-1.5 text-sm text-lavender-ink">
                {tg}
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-2 border-b border-gold pb-1 text-sm font-medium transition hover:text-accent">
            {o.link} <ArrowRight size={16} />
          </a>
        </div>
        <Portrait
          name={SITE.name}
          role={o.role}
          className="mx-auto w-full max-w-[300px]"
        />
      </div>
    </section>
  );
}

/** 4b. Thông tin liên lạc (nền sáng) */
export function Contact({ m }: { m: Messages }) {
  const c = m.contact;
  const chip =
    "inline-flex h-10 items-center rounded-full border border-border-strong px-4 text-sm font-medium transition hover:bg-lavender";
  return (
    <section
      id="contact"
      className="scroll-mt-24 py-20">
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-2`}>
        <div>
          <p className={eyebrow}>{c.eyebrow}</p>
          <h2 className="font-display mt-4 text-[2.5rem] font-semibold leading-tight sm:text-[3.25rem]">
            {c.title} <span className="italic text-accent">{c.accent}</span>
          </h2>
          <p className="mt-5 max-w-md text-muted">{c.sub}</p>
        </div>
        <div className="light-surface rounded-2xl border border-border bg-surface p-7 shadow-[0_24px_50px_-30px_rgb(14_34_51/0.5)]">
          <div className="flex items-center gap-4">
            <span className="font-display grid h-16 w-16 place-items-center rounded-full bg-navy text-xl font-semibold text-[#eaf1f7]">
              PL
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{m.owner.role}</p>
              <p className="font-display text-2xl font-semibold leading-tight">{SITE.name}</p>
              <p className="text-sm text-muted">{m.owner.tags[2]}</p>
            </div>
          </div>
          <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
            <div>
              <dt className="text-muted">
                {c.phone} · {c.phoneNote}
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${SITE.phoneRaw}`}
                  className="mr-2 inline-flex items-center gap-2 text-base font-semibold hover:text-primary">
                  <Phone size={16} />
                  {SITE.phone}
                </a>
                <a
                  href={SITE.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  WhatsApp
                </a>
                <a
                  href={SITE.zalo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  Zalo
                </a>
                <a
                  href={SITE.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  Facebook
                </a>
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-10 gap-y-3">
              <div>
                <dt className="text-muted">{c.kakao}</dt>
                <dd className="mt-1 inline-flex items-center gap-2 font-medium">
                  <MessageCircle size={16} />
                  {SITE.kakao}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{c.email}</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${SITE.email}`}
                    className="inline-flex items-center gap-2 font-medium hover:text-primary">
                    <Mail size={16} />
                    {SITE.email}
                  </a>
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-muted">{c.channels}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                <a
                  href={SITE.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  Telegram
                </a>
                <a
                  href={SITE.channels.house}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  {c.house}
                </a>
                <a
                  href={SITE.channels.apartments}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  {c.apartments}
                </a>
                <a
                  href={SITE.channels.villas}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}>
                  {c.villas}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/** 5. Giới thiệu chung */
export function Intro({ m }: { m: Messages }) {
  const i = m.intro;
  const icons = [UserCheck, ShieldCheck, FileText, Languages];
  return (
    <section className="border-t border-border bg-white py-20">
      <div className={wrap}>
        <p className={eyebrow}>{i.eyebrow}</p>
        <h2 className="font-display mt-4 max-w-3xl text-[2rem] font-semibold leading-tight sm:text-[2.75rem]">{i.title}</h2>
        <p className="mt-5 max-w-[68ch] text-lg text-muted">{i.text}</p>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {i.features.map((f, n) => {
            const Icon = icons[n];
            return (
              <li
                key={f.title}
                className="light-surface rounded-2xl border border-border bg-bg p-6">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-lavender text-primary">
                  <Icon
                    size={20}
                    strokeWidth={1.75}
                  />
                </span>
                <h3 className="font-display mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted">{f.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
