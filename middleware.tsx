import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const userCookie = request.cookies.get("user")?.value;

  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isProfileRoute = request.nextUrl.pathname.startsWith("/profile");

  // 🔐 Not logged in
  if ((isAdminRoute || isProfileRoute) && !userCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 👑 Admin only
  if (isAdminRoute && userCookie) {
    try {
      const user = JSON.parse(userCookie);

      if (user.role !== "admin") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    } catch {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

// ✅ Apply to routes
export const config = {
  matcher: ["/admin/:path*", "/profile"],
};