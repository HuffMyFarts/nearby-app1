import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AGE_GATE_KEY = "age_gate_passed";

// Routes that are always accessible regardless of age gate status
const PUBLIC_PATHS = ["/age-gate", "/underage", "/terms", "/privacy"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow all public paths, API routes, static assets, and Next.js internals
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/icons") ||
    pathname === "/manifest.json" ||
    pathname === "/sw.js" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Check if age gate has been passed via cookie
  const passed = request.cookies.get(AGE_GATE_KEY)?.value === "true";

  if (!passed) {
    const url = request.nextUrl.clone();
    url.pathname = "/age-gate";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
