import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { mutate, readListings } from "@/lib/listings";
import { parseListing } from "@/lib/validate";
import { needsTranslation, translateListingFields, type TranslationStatus } from "@/lib/translate";
import type { Listing } from "@/lib/types";

const deny = () => NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const raw = await req.json().catch(() => null);
  const id = "l" + Date.now().toString(36);
  const p = parseListing(raw, id);
  if (p.error) return bad(p.error);
  const listing = p.listing!;
  const tr = await translateListingFields({
    title: listing.title,
    description: listing.description,
    address: listing.address,
  });
  const saved: Listing = tr.translations ? { ...listing, translations: tr.translations } : listing;
  const items = await mutate((cur) => ({ items: [saved, ...cur], result: [saved, ...cur] }));
  return NextResponse.json({ items, translationStatus: tr.status });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const raw = await req.json().catch(() => null);
  const id = typeof raw?.id === "string" ? raw.id : "";
  const existing = (await readListings()).find((l) => l.id === id);
  if (!existing) return bad("Không tìm thấy tin.", 404);
  const precheck = parseListing(raw, id, existing);
  if (precheck.error) return bad(precheck.error);

  const fields = {
    title: precheck.listing!.title,
    description: precheck.listing!.description,
    address: precheck.listing!.address,
  };
  let translationStatus: TranslationStatus = "unchanged";
  let nextTranslations: Listing["translations"] | undefined = existing.translations;

  if (needsTranslation(fields, existing)) {
    const tr = await translateListingFields(fields);
    translationStatus = tr.status;
    if (tr.translations) {
      nextTranslations = tr.translations;
    } else if (
      existing.title !== fields.title ||
      existing.description !== fields.description ||
      existing.address !== fields.address
    ) {
      // Văn bản gốc đã đổi nhưng dịch lỗi: bỏ bản dịch cũ để tránh hiển thị sai nội dung.
      nextTranslations = undefined;
    }
  }

  try {
    const items = await mutate((cur) => {
      const prev = cur.find((l) => l.id === id);
      if (!prev) throw new Error("NOT_FOUND");
      const p = parseListing(raw, id, prev);
      if (p.error) throw new Error("INVALID:" + p.error);
      const updated: Listing = { ...p.listing! };
      if (nextTranslations) updated.translations = nextTranslations;
      else delete updated.translations;
      const next = cur.map((l) => (l.id === id ? updated : l));
      return { items: next, result: next };
    });
    return NextResponse.json({ items, translationStatus });
  } catch (e) {
    const m = (e as Error).message;
    return m.startsWith("INVALID:") ? bad(m.slice(8)) : bad("Không tìm thấy tin.", 404);
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const id = req.nextUrl.searchParams.get("id") ?? "";
  let removed: Listing | undefined;
  const items = await mutate((cur) => {
    removed = cur.find((l) => l.id === id);
    const next = cur.filter((l) => l.id !== id);
    return { items: next, result: next };
  });
  if (!removed) return bad("Không tìm thấy tin.", 404);
  // Dọn file tải lên không còn tin nào dùng.
  const used = new Set(items.flatMap((l) => [...l.images, l.video]));
  for (const f of [...removed.images, removed.video]) {
    if (f.startsWith("/uploads/") && !used.has(f)) await fs.unlink(path.join(process.cwd(), "public", f)).catch(() => {});
  }
  return NextResponse.json({ items });
}
