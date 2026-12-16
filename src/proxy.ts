import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "./shared/api/jwt";
import { evaluateRouteAccess } from "./shared/api/routeGuard";

/**
 * Protege las rutas privadas (/universidad/* y /admin/*) validando el JWT en cookie httpOnly.
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const decision = evaluateRouteAccess(
    request.nextUrl.pathname,
    request.nextUrl.search,
    token,
  );

  if (decision.action === "allow") {
    return NextResponse.next();
  }

  const response = NextResponse.redirect(
    new URL(decision.destination, request.url),
  );
  if (decision.clearCookie) {
    response.cookies.delete(SESSION_COOKIE_NAME);
  }
  return response;
}

export const config = {
  matcher: ["/universidad/:path*", "/admin/:path*"],
};
