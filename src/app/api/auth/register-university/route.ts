import { NextResponse } from "next/server";
import { env } from "@/shared/config/env";
import { mockRegisterUniversity } from "@/features/auth/mocks/authMocks";
import type {
  RegisterUniversityPayload,
  RegisterUniversityResponse,
} from "@/features/auth/types";
import { errorToJsonResponse, forwardAuthJson } from "../_utils";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as RegisterUniversityPayload;
    const result = env.useMocks
      ? await mockRegisterUniversity(payload)
      : await forwardAuthJson<RegisterUniversityResponse>(
          "/api/auth/register-university",
          payload,
        );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return errorToJsonResponse(error);
  }
}
