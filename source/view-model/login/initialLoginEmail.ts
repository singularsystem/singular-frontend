export const INITIAL_LOGIN_EMAIL_KEY = "singular:initial_login_email";
export const MAX_EMAIL_LENGTH = 254;

export function isValidEmailFormat(raw: string | null | undefined): boolean {
  if (typeof raw !== "string") {
    return false;
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_EMAIL_LENGTH) {
    return false;
  }

  if (/\s/.test(trimmed)) {
    return false;
  }

  const atIndex = trimmed.indexOf("@");
  if (
    atIndex <= 0 ||
    atIndex !== trimmed.lastIndexOf("@") ||
    atIndex >= trimmed.length - 3
  ) {
    return false;
  }

  const domain = trimmed.slice(atIndex + 1);
  if (
    !domain.includes(".") ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..")
  ) {
    return false;
  }

  return true;
}

function getDefaultSessionStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function saveInitialLoginEmail(
  email: string,
  storage?: Storage | null
): void {
  const target = storage === undefined ? getDefaultSessionStorage() : storage;
  if (!target) return;

  try {
    const trimmed = typeof email === "string" ? email.trim() : "";
    if (isValidEmailFormat(trimmed)) {
      target.setItem(INITIAL_LOGIN_EMAIL_KEY, trimmed);
    }
  } catch {
    // Storage indisponível — falha silenciosa
  }
}

export function readAndClearInitialLoginEmail(
  storage?: Storage | null
): string | null {
  const target = storage === undefined ? getDefaultSessionStorage() : storage;
  if (!target) return null;

  let raw: string | null = null;
  try {
    raw = target.getItem(INITIAL_LOGIN_EMAIL_KEY);
  } catch {
    return null;
  } finally {
    try {
      target.removeItem(INITIAL_LOGIN_EMAIL_KEY);
    } catch {
      // ignore
    }
  }

  if (typeof raw !== "string") {
    return null;
  }

  const trimmed = raw.trim();
  if (!isValidEmailFormat(trimmed)) {
    return null;
  }

  return trimmed;
}
