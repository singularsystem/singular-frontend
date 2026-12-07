export const NEXT_SAFE_MAX_LENGTH = 512;

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/;
const SCHEME_REGEX = /[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function validateNextSafe(raw: string | null | undefined): string | null {
  if (typeof raw !== "string" || raw.length === 0) {
    return null;
  }

  if (/^\s/.test(raw)) {
    return null;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }

  if (decoded.length === 0 || decoded.length > NEXT_SAFE_MAX_LENGTH) {
    return null;
  }

  if (/^\s/.test(decoded)) {
    return null;
  }

  if (!decoded.startsWith("/") || decoded.startsWith("//")) {
    return null;
  }

  if (decoded.includes("\\")) {
    return null;
  }

  if (CONTROL_CHARS_REGEX.test(decoded)) {
    return null;
  }

  if (SCHEME_REGEX.test(decoded)) {
    return null;
  }

  if (decoded.toLowerCase().startsWith("/login")) {
    return null;
  }

  return decoded;
}
