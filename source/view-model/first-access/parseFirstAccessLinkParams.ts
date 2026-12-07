import type { FirstAccessLinkParseResult } from "@/source/model/entities/first-access/FirstAccessTypes";

type SearchParamsLike =
  | URLSearchParams
  | { get(name: string): string | null }
  | string
  | null
  | undefined;

export function parseFirstAccessLinkParams(
  input: SearchParamsLike
): FirstAccessLinkParseResult {
  try {
    if (input === null || input === undefined) {
      return { status: "absent", absent: true };
    }

    let rawToken: string | null = null;
    let rawEmail: string | null = null;

    if (typeof input === "string") {
      const normalized = input.startsWith("?") ? input.slice(1) : input;
      const params = new URLSearchParams(normalized);
      rawToken = params.get("token");
      rawEmail = params.get("email");
    } else if (typeof input.get === "function") {
      rawToken = input.get("token");
      rawEmail = input.get("email");
    } else {
      return { status: "absent", absent: true };
    }

    const hasToken = typeof rawToken === "string" && rawToken.trim().length > 0;
    const hasEmail = typeof rawEmail === "string" && rawEmail.trim().length > 0;

    if (hasToken && hasEmail) {
      return {
        status: "complete",
        token: rawToken as string,
        email: rawEmail as string,
      };
    }

    if (hasToken || hasEmail) {
      return { status: "incomplete", incomplete: true };
    }

    return { status: "absent", absent: true };
  } catch {
    return { status: "absent", absent: true };
  }
}
