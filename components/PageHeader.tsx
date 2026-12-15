export default function PageHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="dark-surface bg-navy">
      <div className="mx-auto max-w-[var(--container-page)] px-4 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h1 className="font-display mt-3 max-w-3xl text-[2.25rem] font-semibold leading-tight sm:text-[3rem]">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-muted">{sub}</p>}
      </div>
    </section>
  );
}
