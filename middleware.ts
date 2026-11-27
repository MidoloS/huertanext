import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

const protectedRoutes = ["/panel"];
const publicRoutes = ["/auth/signin", "/auth/signup", "/"];

export function middleware(request: NextRequest) {
  // Add a new header x-current-path which passes the path to downstream components
  const headers = new Headers(request.headers);
  headers.set("x-current-path", request.nextUrl.pathname);

  // comment this when using auth
  return NextResponse.next({ headers });

  const path = request.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.includes(path);
  const isPublicRoute = publicRoutes.includes(path);

  console.log({ path });

  const session = cookies().get("session")?.value;

  console.log({ session, isProtectedRoute, path, isPublicRoute });

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/auth/signin", request.nextUrl));
  }

  if (
    isPublicRoute &&
    session &&
    !request.nextUrl.pathname.startsWith("/panel")
  ) {
    return NextResponse.redirect(new URL("/panel", request.nextUrl));
  }

  return NextResponse.next({ headers });
}

export const config = {
  matcher: [
    // match all routes except static files and APIs
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
