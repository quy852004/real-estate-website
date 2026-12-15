"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";
import { useFavorites } from "@/lib/favorites";

const NAMES: Record<Locale, string> = { vi: "Tiếng Việt", en: "English", ru: "Русский", zh: "中文", ko: "한국어" };
type Nav = { home: string; rent: string; sale: string; about: string; contact: string; favorites: string; language: string; menu: string };
type Props = { locale: Locale; nav: Nav; name: string; tagline: string };

export default function Header({ locale, nav, name, tagline }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { ids } = useFavorites();
  const links = [
    { href: `/${locale}`, label: nav.home, exact: true },
    { href: `/${locale}/rent`, label: nav.rent },
    { href: `/${locale}/sale`, label: nav.sale },
    { href: `/${locale}/about`, label: nav.about },
  ];
  const active = (l: { href: string; exact?: boolean }) => (l.exact ? pathname === l.href : pathname.startsWith(l.href));
  const switchLang = (l: string) => router.push(pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${l}`) + window.location.search);
  const favHref = `/${locale}/favorites`;

  return (
    <header className="dark-surface bar-dark sticky top-0 z-30 border-b border-border">
      <div className="mx-auto flex h-[72px] max-w-[var(--container-page)] items-center gap-4 px-4">
        <Link href={`/${locale}`} className="flex items-center gap-3">
          <span className="font-display grid h-10 w-10 place-items-center rounded-full border border-border-strong text-lg font-semibold">P</span>
          <span className="leading-tight">
            <span className="font-display block text-lg font-semibold">{name}</span>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">{tagline}</span>
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l) ? "page" : undefined}
              className={`relative py-2 text-sm font-medium transition hover:text-primary ${active(l) ? "text-primary" : "text-muted"}`}>
              {l.label}
              {active(l) && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <select aria-label={nav.language} value={locale} onChange={(e) => switchLang(e.target.value)}
            className="field h-10 rounded-full border border-border-strong px-3 text-sm text-ink">
            {locales.map((l) => <option key={l} value={l} className="text-[#0e2233]">{NAMES[l]}</option>)}
          </select>
          <Link href={favHref} aria-label={nav.favorites} title={nav.favorites}
            className="relative grid h-10 w-10 place-items-center rounded-full border border-border-strong transition hover:bg-lavender">
            <Heart size={18} strokeWidth={1.75} />
            {ids.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-on-primary">{ids.length}</span>}
          </Link>
          <Link href={`/${locale}#contact`} className="hidden h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover sm:inline-flex">{nav.contact}</Link>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-border-strong md:hidden"
            aria-label={nav.menu} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border px-4 pb-3 md:hidden" aria-label="Mobile">
          {[...links, { href: `/${locale}#contact`, label: nav.contact }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-sm font-medium">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
