import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/shared/api/jwt";
import { getSessionCookieOptions } from "@/shared/api/session";
import { env } from "@/shared/config/env";
import { mockRegisterStudent } from "@/features/auth/mocks/authMocks";
import type {
  RegisterStudentPayload,
  RegisterStudentResponse,
} from "@/features/auth/types";
import { errorToJsonResponse, forwardAuthJson } from "../_utils";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as RegisterStudentPayload;
    const authResult = env.useMocks
      ? await mockRegisterStudent(payload)
      : await forwardAuthJson<RegisterStudentResponse>(
          "/api/auth/register",
          payload,
        );

    const response = NextResponse.json(
      {
        user: authResult.user,
        ...(authResult.expiresAt ? { expiresAt: authResult.expiresAt } : {}),
      },
      { status: 201 },
    );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      authResult.token,
      getSessionCookieOptions(authResult.token, authResult.expiresAt),
    );

    return response;
  } catch (error) {
    return errorToJsonResponse(error);
  }
}
