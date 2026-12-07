import type { CheckoutPendingRecord } from "@/source/model/entities/first-access/FirstAccessTypes";

export const CHECKOUT_PENDING_STORAGE_KEY = "singular:checkout_pending";
export const CHECKOUT_PENDING_TTL_MS = 2 * 60 * 60 * 1000; // 2 horas

function getDefaultLocalStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function saveCheckoutPending(
  record: { planType: string; planStatus: string; startedAt?: number },
  now?: number,
  storage?: Storage | null
): CheckoutPendingRecord {
  const sanitized: CheckoutPendingRecord = {
    planType: String(record.planType),
    planStatus: String(record.planStatus),
    startedAt:
      typeof record.startedAt === "number" && Number.isFinite(record.startedAt)
        ? record.startedAt
        : (now ?? Date.now()),
  };

  const target = storage === undefined ? getDefaultLocalStorage() : storage;
  if (target) {
    try {
      target.setItem(CHECKOUT_PENDING_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Storage indisponível
    }
  }

  return sanitized;
}

export function clearCheckoutPending(storage?: Storage | null): void {
  const target = storage === undefined ? getDefaultLocalStorage() : storage;
  if (!target) return;
  try {
    target.removeItem(CHECKOUT_PENDING_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function readCheckoutPending(
  now?: number,
  storage?: Storage | null
): CheckoutPendingRecord | null {
  const target = storage === undefined ? getDefaultLocalStorage() : storage;
  if (!target) return null;

  let raw: string | null = null;
  try {
    raw = target.getItem(CHECKOUT_PENDING_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      clearCheckoutPending(target);
      return null;
    }

    const keys = Object.keys(parsed);
    if (
      keys.length !== 3 ||
      !keys.includes("planType") ||
      !keys.includes("planStatus") ||
      !keys.includes("startedAt")
    ) {
      clearCheckoutPending(target);
      return null;
    }

    if (
      typeof parsed.planType !== "string" ||
      parsed.planType.trim().length === 0 ||
      typeof parsed.planStatus !== "string" ||
      parsed.planStatus.trim().length === 0 ||
      typeof parsed.startedAt !== "number" ||
      !Number.isFinite(parsed.startedAt)
    ) {
      clearCheckoutPending(target);
      return null;
    }

    const currentTime = now ?? Date.now();
    if (currentTime - parsed.startedAt > CHECKOUT_PENDING_TTL_MS) {
      clearCheckoutPending(target);
      return null;
    }

    return {
      planType: parsed.planType,
      planStatus: parsed.planStatus,
      startedAt: parsed.startedAt,
    };
  } catch {
    clearCheckoutPending(target);
    return null;
  }
}
