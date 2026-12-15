import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "admin_session";
const WEEK = 7 * 24 * 3600 * 1000;

export const authConfigured = () =>
  !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SECRET ?? "").length >= 16;

const sign = (p: string) => crypto.createHmac("sha256", process.env.ADMIN_SECRET ?? "").update(p).digest("base64url");
const sha = (s: string) => crypto.createHash("sha256").update(s).digest();

export function checkPassword(pw: string) {
  return authConfigured() && crypto.timingSafeEqual(sha(pw), sha(process.env.ADMIN_PASSWORD!));
}
export function createToken() {
  const exp = String(Date.now() + WEEK);
  return `${exp}.${sign(exp)}`;
}
export function verifyToken(t?: string) {
  if (!t || !authConfigured()) return false;
  const [exp, sig] = t.split(".");
  if (!exp || !sig) return false;
  const good = sign(exp);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  return Number(exp) > Date.now();
}
export async function isAdmin() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}
export const cookieOptions = {
  httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: WEEK / 1000,
};
