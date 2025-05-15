import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

const protectedRoutes = ["/home", "/request", "/tracking"];
const adminOnlyRoutes = ["/master"];

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  const isAdminOnlyRoute = adminOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (pathname === "/") {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.redirect(new URL("/home", request.url));
  }

  if (!token && isProtectedRoute) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", encodeURI(request.url));
    return NextResponse.redirect(url);
  }

  if (
    token &&
    isAdminOnlyRoute &&
    !["ROLE_DISTRIBUTOR", "ROLE_PIUTANG"].includes(token.role || "")
  ) {
    return NextResponse.redirect(
      new URL("/home?accessDenied=true", request.url),
    );
  }

  // Jika user sudah login dan mencoba mengakses halaman login/register
  if (token && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Jika user mengakses API routes tanpa token yang valid
  if (pathname.startsWith("/api/protected") && !token) {
    return new NextResponse(
      JSON.stringify({ message: "Authentication required" }),
      {
        status: 401,
        headers: { "content-type": "application/json" },
      },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
    "/home/:path*",
    "/request/:path*",
    "/tracking/:path*",
    "/login",
    "/register",
  ],
};
