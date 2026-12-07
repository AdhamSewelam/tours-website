import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";
import { LOCALE_CODES, DEFAULT_LOCALE } from "@/lib/i18n";

function preferredLocale(req: NextRequest) {
  const fromCookie = req.cookies.get("lang")?.value;
  if (fromCookie && (LOCALE_CODES as string[]).includes(fromCookie)) return fromCookie;
  const header = req.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if ((LOCALE_CODES as string[]).includes(code)) return code;
  }
  return DEFAULT_LOCALE;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin area: everything except the login page needs a valid session.
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // "/" → "/en" (or the visitor's browser language / last chosen language)
  if (pathname === "/") {
    const url = req.nextUrl.clone();
    url.pathname = `/${preferredLocale(req)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
