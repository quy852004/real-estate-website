"use client";
import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { Listing, DealType } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/lib/i18n";
import { formatPrice, localizedField, normalize, t } from "@/lib/format";
import ListingCard from "./ListingCard";

const field = "h-11 w-full rounded-sm border border-border-strong field px-3 text-ink";
const label = "mb-1.5 block text-sm font-medium";

type Initial = { q?: string; district?: string; beds?: number; min?: number; max?: number };

export default function Explorer({ listings, deal, locale, m, initial = {} }: {
  listings: Listing[]; deal: DealType; locale: Locale; m: Messages; initial?: Initial;
}) {
  const step = deal === "rent" ? 500_000 : 100_000_000;
  const prices = listings.map((l) => l.price);
  const lo = prices.length ? Math.floor(Math.min(...prices) / step) * step : 0;
  let hi = prices.length ? Math.ceil(Math.max(...prices) / step) * step : step;
  if (hi <= lo) hi = lo + step;

  const clamp = (v: number | undefined, d: number) => (v === undefined ? d : Math.min(hi, Math.max(lo, v)));
  const init = { q: "", city: "", district: "", type: "", furn: "", beds: 0, pmin: lo, pmax: hi, amin: "", amax: "" };
  const [f, setF] = useState({ ...init, q: initial.q ?? "", district: initial.district ?? "", beds: initial.beds ?? 0, pmin: clamp(initial.min, lo), pmax: clamp(initial.max, hi) });
  const [open, setOpen] = useState(false);
  const set = <K extends keyof typeof init>(k: K, v: (typeof init)[K]) => setF((p) => ({ ...p, [k]: v }));

  const cities = [...new Set(listings.map((l) => l.city))];
  const districts = [...new Set(listings.filter((l) => !f.city || l.city === f.city).map((l) => l.district))];
  const types = [...new Set(listings.map((l) => l.propertyType))];

  const shown = useMemo(() => {
    const q = normalize(f.q.trim());
    return listings.filter((l) =>
      (!q || normalize(`${l.title} ${localizedField(l, locale, "title")} ${l.address} ${localizedField(l, locale, "address")} ${l.district} ${l.city}`).includes(q)) &&
      (!f.city || l.city === f.city) && (!f.district || l.district === f.district) &&
      (!f.type || l.propertyType === f.type) && (!f.furn || l.furnishing === f.furn) &&
      l.bedrooms >= f.beds && l.price >= f.pmin && l.price <= f.pmax &&
      (f.amin === "" || l.area >= Number(f.amin)) && (f.amax === "" || l.area <= Number(f.amax)));
  }, [listings, f]);

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
          className="mb-4 inline-flex h-11 items-center gap-2 rounded-sm border border-border-strong px-4 text-sm font-medium lg:hidden">
          <SlidersHorizontal size={16} /> {m.filters.show}
        </button>
        <form onSubmit={(e) => e.preventDefault()} className={`${open ? "block" : "hidden"} space-y-4 rounded-md border border-border glass p-4 lg:block`}>
          <div><label className={label} htmlFor="q">{m.filters.keyword}</label>
            <input id="q" className={field} value={f.q} onChange={(e) => set("q", e.target.value)} placeholder={m.filters.keyword} /></div>
          <div><label className={label} htmlFor="city">{m.filters.city}</label>
            <select id="city" className={field} value={f.city} onChange={(e) => setF((p) => ({ ...p, city: e.target.value, district: "" }))}>
              <option value="">{m.filters.allCities}</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className={label} htmlFor="district">{m.filters.district}</label>
            <select id="district" className={field} value={f.district} onChange={(e) => set("district", e.target.value)}>
              <option value="">{m.filters.allDistricts}</option>{districts.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className={label} htmlFor="type">{m.filters.propertyType}</label>
            <select id="type" className={field} value={f.type} onChange={(e) => set("type", e.target.value)}>
              <option value="">{m.filters.allTypes}</option>{types.map((x) => <option key={x} value={x}>{m.propertyType[x]}</option>)}</select></div>
          <fieldset>
            <legend className={label}>{m.filters.price}: <span className="font-normal text-muted tabular-nums">
              {t(m.filters.priceRange, { min: formatPrice(f.pmin, locale, m), max: formatPrice(f.pmax, locale, m) })}</span></legend>
            <input type="range" aria-label={`${m.filters.price} min`} className="w-full accent-primary" min={lo} max={hi} step={step} value={f.pmin}
              onChange={(e) => set("pmin", Math.min(Number(e.target.value), f.pmax))} />
            <input type="range" aria-label={`${m.filters.price} max`} className="w-full accent-primary" min={lo} max={hi} step={step} value={f.pmax}
              onChange={(e) => set("pmax", Math.max(Number(e.target.value), f.pmin))} />
          </fieldset>
          <div><label className={label} htmlFor="furn">{m.filters.furnishing}</label>
            <select id="furn" className={field} value={f.furn} onChange={(e) => set("furn", e.target.value)}>
              <option value="">{m.filters.anyFurnishing}</option>
              {(["none", "basic", "full"] as const).map((x) => <option key={x} value={x}>{m.furnishing[x]}</option>)}</select></div>
          <fieldset><legend className={label}>{m.filters.bedrooms}</legend>
            <div className="flex flex-wrap gap-2">{[0, 1, 2, 3, 4].map((n) => (
              <button key={n} type="button" aria-pressed={f.beds === n} onClick={() => set("beds", n)}
                className={`h-10 min-w-12 rounded-full border px-4 text-sm font-medium transition ${f.beds === n ? "border-primary bg-primary/10 text-primary" : "border-border-strong field hover:border-primary"}`}>
                {n === 0 ? m.filters.any : `${n}+`}</button>))}</div></fieldset>
          <fieldset><legend className={label}>{m.filters.area}</legend>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={0} inputMode="numeric" aria-label={m.filters.areaMin} placeholder={m.filters.areaMin} className={field} value={f.amin} onChange={(e) => set("amin", e.target.value)} />
              <input type="number" min={0} inputMode="numeric" aria-label={m.filters.areaMax} placeholder={m.filters.areaMax} className={field} value={f.amax} onChange={(e) => set("amax", e.target.value)} />
            </div></fieldset>
          <button type="button" onClick={() => setF(init)}
            className="h-11 w-full rounded-full border border-border-strong text-sm font-medium transition hover:bg-white/70">{m.filters.reset}</button>
        </form>
      </div>
      <section aria-live="polite">
        <p className="mb-4 text-sm text-muted">{t(m.filters.results, { count: shown.length })}</p>
        {shown.length ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2">{shown.map((l) => <ListingCard key={l.id} l={l} locale={locale} m={m} />)}</div>
        ) : (
          <div className="rounded-md border border-border glass p-10 text-center">
            <p className="font-medium">{m.filters.noResults}</p><p className="mt-1 text-sm text-muted">{m.filters.noResultsHint}</p>
          </div>
        )}
      </section>
    </div>
  );
}
