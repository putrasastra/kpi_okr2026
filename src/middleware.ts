import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = ["/ticket", "/ticket-category", "/forbidden"];

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const hostname = request.headers.get("host") || "";
  const protocol = "https";
  const fullHostURL = `${protocol}://${hostname}`;

  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (pathname === "/") {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.redirect(new URL("/ticket", request.url));
  }

  if (!token && isProtectedRoute) {
    const redirectUrl = new URL("https://sso.sastro.id/login");
    redirectUrl.searchParams.set("callbackUrl", request.url); // return back
    return NextResponse.redirect(redirectUrl);
  }

  if (token && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/ticket", request.url));
  }

  // Skip domain check for forbidden page to prevent redirect loops
  if (pathname !== "/forbidden") {
    // Check if user has permission to access the subdomain
    if (!token?.whitelistDomain?.includes(fullHostURL)) {
      const redirectUrl = new URL("/forbidden", request.url);
      redirectUrl.searchParams.set(
        "message",
        `You do not have permission to access the subdomain: ${fullHostURL}`,
      );
      return NextResponse.redirect(redirectUrl);
    }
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
    "/ticket/:path*",
    "/ticket-category/:path*",
    "/login",
  ],
};
