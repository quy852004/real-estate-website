import { portraitSrc } from "@/lib/portrait";

export default function Portrait({ name, role, className = "" }: { name: string; role: string; className?: string }) {
  return (
    <figure className={`dark-surface glass overflow-hidden rounded-2xl border border-border p-3 ${className}`}>
      <img src={portraitSrc()} alt={name} className="aspect-[4/5] w-full rounded-xl object-cover" />
      <figcaption className="px-2 pb-1 pt-3">
        <p className="font-display text-lg font-semibold leading-tight">{name}</p>
        <p className="text-sm text-muted">{role}</p>
      </figcaption>
    </figure>
  );
}
