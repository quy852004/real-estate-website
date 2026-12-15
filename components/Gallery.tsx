"use client";
import { useState } from "react";

export default function Gallery({ images, label }: { images: string[]; label: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="space-y-3" aria-label={label}>
      <img src={images[i]} alt="" className="aspect-[16/10] w-full rounded-md border border-border object-cover" />
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`${label} ${n + 1}`} aria-current={n === i}
              className={`overflow-hidden rounded-sm border-2 ${n === i ? "border-primary" : "border-border"}`}>
              <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
