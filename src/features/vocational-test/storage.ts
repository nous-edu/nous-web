import { LATEST_ATTEMPT_STORAGE_KEY } from "./constants";
import type { TestAttemptResponse } from "./types";

export function saveLatestAttempt(attempt: TestAttemptResponse): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      LATEST_ATTEMPT_STORAGE_KEY,
      JSON.stringify(attempt),
    );
  } catch {
    // Ignorar errores de cuota o modo privado.
  }
}

export function readLatestAttempt(): TestAttemptResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(LATEST_ATTEMPT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TestAttemptResponse;
  } catch {
    return null;
  }
}
