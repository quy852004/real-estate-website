import { promises as fs } from "fs";
import path from "path";
import type { Listing, DealType } from "./types";

const FILE = path.join(process.cwd(), "data", "listings.json");

export async function readListings(): Promise<Listing[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Listing[];
  } catch {
    return [];
  }
}

export async function writeListings(items: Listing[]): Promise<void> {
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export async function getListing(id: string) {
  return (await readListings()).find((l) => l.id === id) ?? null;
}

export async function byDeal(deal: DealType) {
  return (await readListings()).filter((l) => l.dealType === deal);
}

/** Tin cùng loại giao dịch: ưu tiên cùng quận, rồi cùng thành phố, rồi còn lại. */
export function relatedTo(current: Listing, all: Listing[], limit = 3): Listing[] {
  const pool = all.filter((l) => l.id !== current.id && l.dealType === current.dealType);
  const score = (l: Listing) =>
    (l.city === current.city && l.district === current.district ? 2 : l.city === current.city ? 1 : 0) * 10 +
    (l.propertyType === current.propertyType ? 1 : 0);
  return pool.sort((a, b) => score(b) - score(a)).filter((l) => score(l) > 0).slice(0, limit);
}

// Tuần tự hoá các lần ghi để hai yêu cầu cùng lúc không ghi đè nhau.
let chain: Promise<unknown> = Promise.resolve();
export function mutate<T>(fn: (items: Listing[]) => Promise<{ items: Listing[]; result: T }> | { items: Listing[]; result: T }): Promise<T> {
  const run = chain.then(async () => {
    const { items, result } = await fn(await readListings());
    await writeListings(items);
    return result;
  });
  chain = run.catch(() => undefined);
  return run;
}
