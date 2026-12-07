"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { IssuerProfileRepository } from "@/source/model/repositories/issuer-profile.repository";

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

export function isEmptyIssuerProfileId(id?: string | null): boolean {
  if (typeof id !== "string") return true;
  const trimmed = id.trim();
  return trimmed.length === 0 || trimmed === EMPTY_GUID;
}

export function getProfileReminderDismissKey(userId: string): string {
  return `singular:profile_reminder_dismissed:${userId}`;
}

export function isProfileReminderDismissed(
  userId: string,
  storage?: Storage | null
): boolean {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== "undefined"
        ? window.localStorage
        : null;
  if (!target) return false;
  try {
    return target.getItem(getProfileReminderDismissKey(userId)) === "1";
  } catch {
    return false;
  }
}

export function setProfileReminderDismissed(
  userId: string,
  dismissed: boolean,
  storage?: Storage | null
): void {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== "undefined"
        ? window.localStorage
        : null;
  if (!target) return;
  try {
    const key = getProfileReminderDismissKey(userId);
    if (dismissed) {
      target.setItem(key, "1");
    } else {
      target.removeItem(key);
    }
  } catch {
    // Storage indisponível
  }
}

export function useProfileReminderViewModel(
  repositoryOverride?: Pick<IssuerProfileRepository, "getProfile">
) {
  const { user, token } = useAuth();
  const { secureFetch } = useSecureFetch();
  const [showReminder, setShowReminder] = useState(false);

  const repoRef = useRef<Pick<IssuerProfileRepository, "getProfile"> | null>(
    null
  );
  repoRef.current =
    repositoryOverride ?? new IssuerProfileRepository(secureFetch);

  useEffect(() => {
    const userId = user?.id;
    if (!userId || !token) {
      setShowReminder(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const profile = await repoRef.current!.getProfile();
        if (cancelled) return;

        if (isEmptyIssuerProfileId(profile?.id)) {
          setShowReminder(!isProfileReminderDismissed(userId));
        } else {
          setProfileReminderDismissed(userId, false);
          setShowReminder(false);
        }
      } catch {
        if (!cancelled) {
          setShowReminder(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, user?.id]);

  const dismissReminder = useCallback(() => {
    if (user?.id) {
      setProfileReminderDismissed(user.id, true);
    }
    setShowReminder(false);
  }, [user?.id]);

  return {
    showReminder,
    dismissReminder,
  };
}
