export type FormDraftType = "paee-portage" | "paee-plan" | "pei";

export interface StoredFormDraft<TPayload = unknown> {
  version: 1;
  type: FormDraftType;
  userId: string;
  targetId: string;
  studentName?: string;
  subtitle?: string;
  answeredCount?: number;
  totalCount?: number;
  updatedAt: string;
  payload: TPayload;
}

const DRAFT_PREFIX = "singular_draft:";

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function buildDraftKey(
  type: FormDraftType,
  userId: string,
  targetId: string,
): string {
  return `${DRAFT_PREFIX}${type}:${userId}:${targetId}`;
}

export function saveDraft<TPayload>(
  type: FormDraftType,
  userId: string,
  targetId: string,
  payload: TPayload,
  meta?: {
    studentName?: string;
    subtitle?: string;
    answeredCount?: number;
    totalCount?: number;
  },
): StoredFormDraft<TPayload> | null {
  const storage = getStorage();
  if (!storage || !userId || !targetId) return null;

  const draft: StoredFormDraft<TPayload> = {
    version: 1,
    type,
    userId,
    targetId,
    studentName: meta?.studentName,
    subtitle: meta?.subtitle,
    answeredCount: meta?.answeredCount,
    totalCount: meta?.totalCount,
    updatedAt: new Date().toISOString(),
    payload,
  };

  try {
    storage.setItem(buildDraftKey(type, userId, targetId), JSON.stringify(draft));
    return draft;
  } catch {
    return null;
  }
}

export function loadDraft<TPayload>(
  type: FormDraftType,
  userId: string,
  targetId: string,
): StoredFormDraft<TPayload> | null {
  const storage = getStorage();
  if (!storage || !userId || !targetId) return null;

  try {
    const raw = storage.getItem(buildDraftKey(type, userId, targetId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredFormDraft<TPayload>;
    if (!parsed || parsed.version !== 1 || parsed.type !== type) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(
  type: FormDraftType,
  userId: string,
  targetId: string,
): void {
  const storage = getStorage();
  if (!storage || !userId || !targetId) return;

  try {
    storage.removeItem(buildDraftKey(type, userId, targetId));
  } catch {
    // ignore storage errors
  }
}

export function listUserDrafts(
  type: FormDraftType,
  userId: string,
): StoredFormDraft[] {
  const storage = getStorage();
  if (!storage || !userId) return [];

  const prefix = `${DRAFT_PREFIX}${type}:${userId}:`;
  const drafts: StoredFormDraft[] = [];

  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const raw = storage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as StoredFormDraft;
        if (parsed && parsed.version === 1 && parsed.type === type) {
          drafts.push(parsed);
        }
      } catch {
        // skip corrupted entry
      }
    }
  } catch {
    return [];
  }

  return drafts.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export function formatDraftTime(isoString: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
