import { NextRequest, NextResponse } from "next/server";
import { COOKIE, authConfigured, checkPassword, cookieOptions, createToken } from "@/lib/auth";

const tries = new Map<string, { n: number; t: number }>();

export async function POST(req: NextRequest) {
  if (!authConfigured()) return NextResponse.json({ error: "Chưa cấu hình ADMIN_PASSWORD và ADMIN_SECRET (≥ 16 ký tự) trong .env." }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const rec = tries.get(ip);
  if (rec && rec.n >= 5 && Date.now() - rec.t < 15 * 60_000) return NextResponse.json({ error: "Thử sai quá nhiều lần. Đợi 15 phút." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (typeof body.password !== "string" || !checkPassword(body.password)) {
    tries.set(ip, { n: (rec && Date.now() - rec.t < 15 * 60_000 ? rec.n : 0) + 1, t: Date.now() });
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Sai mật khẩu." }, { status: 401 });
  }
  tries.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions);
  return res;
}
