import { NextRequest, NextResponse } from "next/server";
const locales = ["vi", "en", "ru", "zh", "ko"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const url = req.nextUrl.clone();
  url.pathname = `/vi${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 308);
}
export const config = { matcher: ["/((?!admin|api|_next|samples|uploads|.*\\..*).*)"] };
