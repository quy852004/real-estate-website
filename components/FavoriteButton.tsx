"use client";
import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/favorites";

export default function FavoriteButton({ id, addLabel, removeLabel, className = "" }: { id: string; addLabel: string; removeLabel: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" onClick={() => toggle(id)} aria-pressed={on} aria-label={on ? removeLabel : addLabel} title={on ? removeLabel : addLabel}
      className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-[#0b1a28]/85 text-white transition hover:bg-[#0b1a28] ${className}`}>
      <Heart size={18} strokeWidth={1.75} className={on ? "fill-white" : ""} />
    </button>
  );
}
