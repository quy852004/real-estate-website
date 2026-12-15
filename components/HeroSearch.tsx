"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/lib/i18n";
import { t } from "@/lib/format";

type D = { name: string; code: string; count: number };
const field = "field h-12 w-full rounded-xl border border-border-strong px-4 text-ink";

export default function HeroSearch({ locale, m, districts, children }: { locale: Locale; m: Messages; districts: D[]; children: React.ReactNode }) {
  const router = useRouter();
  const [district, setDistrict] = useState("");
  const [deal, setDeal] = useState<"rent" | "sale">("rent");
  const [beds, setBeds] = useState(0);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const h = m.home;
  const unit = (deal === "rent" ? m.units.million : m.units.billion).trim();
  const factor = deal === "rent" ? 1e6 : 1e9;

  function go(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (district) q.set("district", district);
    if (beds) q.set("beds", String(beds));
    if (min) q.set("min", String(Math.round(Number(min) * factor)));
    if (max) q.set("max", String(Math.round(Number(max) * factor)));
    router.push(`/${locale}/${deal}${q.toString() ? `?${q}` : ""}`);
  }
  const pill = (on: boolean) =>
    `h-10 min-w-12 rounded-full border px-4 text-sm font-medium transition ${on ? "border-accent bg-accent/15 text-primary" : "border-border-strong field hover:border-accent"}`;

  return (
    <div className="mx-auto grid max-w-[var(--container-page)] gap-10 px-4 py-14 lg:grid-cols-[1fr_400px] lg:py-20">
      <div>
        {children}
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{h.chooseDistrict}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {districts.map((d) => {
            const on = district === d.name;
            return (
              <button key={d.name} type="button" aria-pressed={on} onClick={() => setDistrict(on ? "" : d.name)}
                className={`rounded-2xl border p-4 text-left transition ${on ? "border-accent bg-white/15" : "border-border bg-white/[0.06] hover:bg-white/10"}`}>
                <span className="flex items-start justify-between">
                  <span className="font-display text-xl font-semibold">{d.code}</span>
                  <span className="rounded-full bg-lavender px-2 py-0.5 text-[11px] text-lavender-ink">{t(h.listingsCount, { count: d.count })}</span>
                </span>
                <span className="mt-6 block text-sm font-medium">{d.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={go} className="light-surface h-fit rounded-3xl border border-white/60 bg-gradient-to-br from-[#dcebf7] via-[#f4f8fb] to-[#e3f0ea] p-6 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
        <h2 className="font-display text-2xl font-semibold">{h.panelTitle}</h2>
        <div className="mt-5 space-y-4">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-muted">{h.dealLabel}</legend>
            <div className="flex gap-2">
              {(["rent", "sale"] as const).map((d) => (
                <button key={d} type="button" aria-pressed={deal === d} onClick={() => setDeal(d)} className={pill(deal === d)}>{m.nav[d === "rent" ? "rent" : "sale"]}</button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="hs-city" className="mb-1.5 block text-sm font-medium text-muted">{h.city}</label>
            <select id="hs-city" className={field} disabled defaultValue="dn"><option value="dn">{h.cityValue}</option></select>
          </div>
          <div>
            <label htmlFor="hs-district" className="mb-1.5 block text-sm font-medium text-muted">{h.district}</label>
            <select id="hs-district" className={field} value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">{h.allDistricts}</option>{districts.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-muted">{h.bedrooms}</legend>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3].map((n) => (
                <button key={n} type="button" aria-pressed={beds === n} onClick={() => setBeds(n)} className={pill(beds === n)}>
                  {n === 0 ? m.filters.any : `${n}+`}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-muted">{t(h.price, { unit })}</legend>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={0} step="any" inputMode="decimal" aria-label={h.from} placeholder={h.from} value={min} onChange={(e) => setMin(e.target.value)} className={field} />
              <input type="number" min={0} step="any" inputMode="decimal" aria-label={h.to} placeholder={h.to} value={max} onChange={(e) => setMax(e.target.value)} className={field} />
            </div>
          </fieldset>
          <button type="submit" className="h-12 w-full rounded-full bg-primary text-sm font-semibold text-on-primary transition hover:bg-primary-hover">{h.show}</button>
        </div>
      </form>
    </div>
  );
}
