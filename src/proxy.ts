import { NextResponse, type NextRequest } from "next/server";
import { getDashboardPath } from "@/lib/auth-routes";
import { getSession } from "@/lib/auth-server";

const AUTH_PAGES = new Set(["/login", "/register"]);

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const session = await getSession(request.headers);

  if (AUTH_PAGES.has(pathname)) {
    if (session?.user) {
      return NextResponse.redirect(
        new URL(getDashboardPath(session.user.role), request.url),
      );
    }

    return NextResponse.next();
  }

  if (
    (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) &&
    !session?.user
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/dashboard/:path*"],
};
