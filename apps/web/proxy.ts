import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 route protection (proxy replaces the old middleware).
 *
 * Optimistic check only: if the session cookie is missing, send the visitor
 * to /login and remember where they were going. The full session + role check
 * happens server-side in the dashboard layouts / pages (the DAL).
 */
const SESSION_COOKIE = "better-auth.session_token";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasSession = request.cookies.has(SESSION_COOKIE);
  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    const next = pathname + request.nextUrl.search;
    loginUrl.searchParams.set("next", next);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*"],
};
