"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearDraft,
  FormDraftType,
  loadDraft,
  saveDraft,
  StoredFormDraft,
} from "@/lib/form-drafts";

interface UseFormDraftOptions {
  type: FormDraftType;
  userId?: string;
  targetId?: string;
  enabled?: boolean;
  hasUnsavedChanges?: boolean;
}

export function useFormDraft<TPayload>({
  type,
  userId,
  targetId,
  enabled = true,
  hasUnsavedChanges = false,
}: UseFormDraftOptions) {
  const [availableDraft, setAvailableDraft] =
    useState<StoredFormDraft<TPayload> | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!enabled || !userId || !targetId) {
      setAvailableDraft(null);
      setChecked(false);
      return;
    }

    const existing = loadDraft<TPayload>(type, userId, targetId);
    setAvailableDraft(existing);
    if (existing?.updatedAt) {
      setLastSavedAt(existing.updatedAt);
    }
    setChecked(true);
  }, [type, userId, targetId, enabled]);

  useEffect(() => {
    if (!enabled || !hasUnsavedChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled, hasUnsavedChanges]);

  const persistDraft = useCallback(
    (
      payload: TPayload,
      meta?: {
        studentName?: string;
        subtitle?: string;
        answeredCount?: number;
        totalCount?: number;
      },
    ) => {
      if (!enabled || !userId || !targetId) return null;
      const saved = saveDraft(type, userId, targetId, payload, meta);
      if (saved) {
        setLastSavedAt(saved.updatedAt);
        setAvailableDraft(null);
      }
      return saved;
    },
    [enabled, type, userId, targetId],
  );

  const dismissDraft = useCallback(() => {
    setAvailableDraft(null);
  }, []);

  const removeDraft = useCallback(() => {
    if (userId && targetId) {
      clearDraft(type, userId, targetId);
    }
    setAvailableDraft(null);
    setLastSavedAt(null);
  }, [type, userId, targetId]);

  return {
    availableDraft,
    checked,
    lastSavedAt,
    persistDraft,
    dismissDraft,
    removeDraft,
  };
}
