"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "phuocle:favorites";
const listeners = new Set<() => void>();

function snapshot() {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const ids = useMemo<string[]>(() => { try { return JSON.parse(raw); } catch { return []; } }, [raw]);
  const toggle = useCallback((id: string) => {
    let cur: string[] = [];
    try { cur = JSON.parse(snapshot()); } catch {}
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    listeners.forEach((l) => l());
  }, []);
  return { ids, has: (id: string) => ids.includes(id), toggle };
}
