import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/shared/api/jwt";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
