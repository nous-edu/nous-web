import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "./shared/api/jwt";
import { evaluateRouteAccess } from "./shared/api/routeGuard";
import { verifySessionUserFromToken } from "./shared/api/sessionVerifier";

/** Protege rutas privadas verificando la firma del JWT antes de leer sus claims. */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionUserFromToken(token);
  const decision = evaluateRouteAccess(
    request.nextUrl.pathname,
    request.nextUrl.search,
    user,
    Boolean(token),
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
