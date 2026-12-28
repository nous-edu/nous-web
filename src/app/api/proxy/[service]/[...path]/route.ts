import { NextResponse, type NextRequest } from "next/server";
import { forwardHttp } from "@/shared/api/httpClient";
import { getSessionToken } from "@/shared/api/session";
import type { ServiceTarget } from "@/types/api";
import { errorToJsonResponse } from "../../../auth/_utils";

const ALLOWED_SERVICES: ReadonlySet<ServiceTarget> = new Set([
  "core",
  "recommender",
  "notifications",
]);

function isValidTargetPath(segments: string[]): boolean {
  if (segments.length === 0 || segments[0] !== "api") {
    return false;
  }
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".." &&
      !segment.includes("://"),
  );
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ service: string; path: string[] }> },
) {
  const { service, path } = await context.params;

  if (!ALLOWED_SERVICES.has(service as ServiceTarget)) {
    return NextResponse.json(
      { status: 404, type: "invalid_service", title: "Servicio no válido." },
      { status: 404 },
    );
  }

  if (!isValidTargetPath(path)) {
    return NextResponse.json(
      { status: 400, type: "invalid_path", title: "Ruta de API no válida." },
      { status: 400 },
    );
  }

  try {
    const token = await getSessionToken();
    const targetPath = `/${path.join("/")}${request.nextUrl.search}`;
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const body = hasBody ? await request.arrayBuffer() : undefined;

    const upstream = await forwardHttp({
      service: service as ServiceTarget,
      path: targetPath,
      method: request.method,
      headers: request.headers,
      body,
      token,
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }

    if (upstream.status === 204 || upstream.status === 304) {
      return new NextResponse(null, {
        status: upstream.status,
        headers: responseHeaders,
      });
    }

    const responseBody = await upstream.arrayBuffer();
    return new NextResponse(responseBody, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    return errorToJsonResponse(error);
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
