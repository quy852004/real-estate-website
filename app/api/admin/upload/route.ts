import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import crypto from "crypto";
import path from "path";
import { isAdmin } from "@/lib/auth";

const TYPES: Record<string, { ext: string; max: number }> = {
  "image/jpeg": { ext: "jpg", max: 8e6 }, "image/png": { ext: "png", max: 8e6 }, "image/webp": { ext: "webp", max: 8e6 },
  "video/mp4": { ext: "mp4", max: 80e6 }, "video/webm": { ext: "webm", max: 80e6 },
};

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("files") ?? []).filter((f): f is File => typeof f !== "string");
  if (!files.length) return NextResponse.json({ error: "Chưa chọn file." }, { status: 400 });
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const f of files) {
    const rule = TYPES[f.type];
    if (!rule) return NextResponse.json({ error: `Định dạng không hỗ trợ: ${f.name} (chấp nhận JPG, PNG, WebP, MP4, WebM).` }, { status: 400 });
    if (f.size > rule.max) return NextResponse.json({ error: `${f.name} quá lớn (tối đa ${rule.max / 1e6} MB).` }, { status: 400 });
    const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.${rule.ext}`;
    await fs.writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return NextResponse.json({ urls });
}
