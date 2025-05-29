import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = ["/ticket", "/ticket-category", "/forbidden"];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const host = request.headers.get("host") ?? "support.sastro.id";
  const protocol = host.includes("localhost") ? "http" : "https";
  const fullHostURL = `${protocol}://${host}`;
  const callbackUrl = `${fullHostURL}${pathname}${search}`;

  const isProtected = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  const redirectToLogin = () => {
    const url = new URL("https://sso.sastro.id/login");
    url.searchParams.set("callbackUrl", callbackUrl);
    url.searchParams.set(
      "message",
      "You are not authorized to access this page",
    );
    return NextResponse.redirect(url);
  };

  if (pathname === "/") {
    return token
      ? NextResponse.redirect(new URL("/ticket", request.url))
      : redirectToLogin();
  }

  if (!token && isProtected) return redirectToLogin();

  if (token && ["/login", "/register"].includes(pathname)) {
    return NextResponse.redirect(new URL("/ticket", request.url));
  }

  if (
    pathname !== "/forbidden" &&
    token &&
    !token?.whitelistDomain?.includes(fullHostURL)
  ) {
    const url = new URL("/forbidden", request.url);
    url.searchParams.set(
      "message",
      `You do not have permission to access the subdomain: ${fullHostURL}`,
    );
    return NextResponse.redirect(url);
  }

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
