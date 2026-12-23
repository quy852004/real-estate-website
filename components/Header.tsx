"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Heart, Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";
import { useFavorites } from "@/lib/favorites";

const NAMES: Record<Locale, string> = { vi: "Tiếng Việt", en: "English", ru: "Русский", zh: "中文", ko: "한국어" };

function FlagIcon({ locale }: { locale: Locale }) {
  const clipId = useId();
  const cls = "h-[14px] w-5 shrink-0 rounded-[2px] ring-1 ring-white/20";
  switch (locale) {
    case "vi":
      return (
        <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
          <rect width="30" height="20" fill="#da251d" />
          <polygon
            fill="#ffff00"
            points="15,4 16.47,8.53 21.24,8.53 17.38,11.33 18.85,15.86 15,13.06 11.15,15.86 12.62,11.33 8.76,8.53 13.53,8.53"
          />
        </svg>
      );
    case "en":
      return (
        <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
          <clipPath id={clipId}>
            <rect width="30" height="20" />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect width="30" height="20" fill="#012169" />
            <path d="M0,0 L30,20 M30,0 L0,20" stroke="#ffffff" strokeWidth="4" />
            <path d="M0,0 L30,20 M30,0 L0,20" stroke="#c8102e" strokeWidth="2" />
            <path d="M15,0 V20 M0,10 H30" stroke="#ffffff" strokeWidth="6" />
            <path d="M15,0 V20 M0,10 H30" stroke="#c8102e" strokeWidth="3.5" />
          </g>
        </svg>
      );
    case "ru":
      return (
        <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
          <rect width="30" height="6.67" y="0" fill="#ffffff" />
          <rect width="30" height="6.67" y="6.67" fill="#0039a6" />
          <rect width="30" height="6.67" y="13.33" fill="#d52b1e" />
        </svg>
      );
    case "zh":
      return (
        <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
          <rect width="30" height="20" fill="#de2910" />
          <polygon
            fill="#ffde00"
            points="5,2.5 5.88,5.21 8.73,5.21 6.42,6.89 7.3,9.6 5,7.92 2.7,9.6 3.58,6.89 1.27,5.21 4.12,5.21"
          />
          <circle cx="10.2" cy="2.6" r="0.9" fill="#ffde00" />
          <circle cx="12" cy="4.4" r="0.9" fill="#ffde00" />
          <circle cx="12" cy="6.8" r="0.9" fill="#ffde00" />
          <circle cx="10.2" cy="8.6" r="0.9" fill="#ffde00" />
        </svg>
      );
    case "ko":
      return (
        <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
          <rect width="30" height="20" fill="#ffffff" />
          <circle cx="15" cy="10" r="4.6" fill="#0047a0" />
          <path d="M10.4,10 A4.6,4.6 0 0,1 19.6,10 A2.3,2.3 0 0,1 15,10 A2.3,2.3 0 0,0 10.4,10 Z" fill="#cd2e3a" />
          <g stroke="#111111" strokeWidth="0.95" strokeLinecap="butt">
            <path d="M6.2,5.2 L8.7,3.6 M7.1,6.5 L9.6,4.9 M8,7.8 L10.5,6.2" />
            <path d="M21.3,3.6 L23.8,5.2 M20.4,4.9 L22.9,6.5 M19.5,6.2 L22,7.8" />
            <path d="M8,12.2 L10.5,13.8 M7.1,13.5 L9.6,15.1 M6.2,14.8 L8.7,16.4" />
            <path d="M19.5,13.8 L22,12.2 M20.4,15.1 L22.9,13.5 M21.3,16.4 L23.8,14.8" />
          </g>
        </svg>
      );
  }
}

type Nav = { home: string; rent: string; sale: string; about: string; contact: string; favorites: string; language: string; menu: string };
type Props = { locale: Locale; nav: Nav; name: string; tagline: string };

export default function Header({ locale, nav, name, tagline }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const { ids } = useFavorites();

  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [langOpen]);

  const links = [
    { href: `/${locale}`, label: nav.home, exact: true },
    { href: `/${locale}/rent`, label: nav.rent },
    { href: `/${locale}/sale`, label: nav.sale },
    { href: `/${locale}/about`, label: nav.about },
  ];
  const active = (l: { href: string; exact?: boolean }) => (l.exact ? pathname === l.href : pathname.startsWith(l.href));
  const switchLang = (l: Locale) => {
    setLangOpen(false);
    if (l === locale) return;
    router.push(pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${l}`) + window.location.search);
  };
  const favHref = `/${locale}/favorites`;

  return (
    <header className="dark-surface bar-dark sticky top-0 z-30 border-b border-border">
      <div className="mx-auto flex h-[72px] max-w-[var(--container-page)] items-center gap-4 px-4">
        <Link href={`/${locale}`} className="flex items-center gap-3">
          <img src="/brand/logo-mark.svg" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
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
          <div ref={langRef} className="relative">
            <button
              type="button"
              aria-label={nav.language}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              onClick={() => setLangOpen((v) => !v)}
              className="field inline-flex h-10 items-center gap-2 rounded-full border border-border-strong px-3 text-sm text-ink transition hover:bg-lavender"
            >
              <FlagIcon locale={locale} />
              <span>{NAMES[locale]}</span>
              <ChevronDown size={14} className={`text-muted transition-transform ${langOpen ? "rotate-180" : ""}`} />
            </button>
            {langOpen && (
              <ul
                role="listbox"
                aria-label={nav.language}
                className="absolute right-0 mt-2 min-w-[152px] overflow-hidden rounded-2xl border border-border bg-navy-deep p-1 shadow-xl"
              >
                {locales.map((l) => (
                  <li key={l} role="option" aria-selected={l === locale}>
                    <button
                      type="button"
                      onClick={() => switchLang(l)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition ${
                        l === locale ? "bg-lavender font-medium text-primary" : "text-ink hover:bg-lavender/70"
                      }`}
                    >
                      <FlagIcon locale={l} />
                      <span>{NAMES[l]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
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
