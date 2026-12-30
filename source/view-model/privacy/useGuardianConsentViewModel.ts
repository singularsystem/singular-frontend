"use client";

import { useCallback, useEffect, useState } from "react";
import {
  downloadStudentDsarPackage,
  listStudentConsents,
  recordStudentConsent,
  revokeGuardianConsent,
} from "@/source/infrastructure/privacy/PrivacyRepository";
import type {
  CreateGuardianConsentPayload,
  GuardianConsentItem,
} from "@/source/model/privacy/PrivacyTypes";

export function useGuardianConsentViewModel(
  studentId: string,
  token: string | null,
) {
  const [consents, setConsents] = useState<GuardianConsentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!studentId || !token) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const data = await listStudentConsents(token, studentId);
      setConsents(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os registros LGPD.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [studentId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const addConsent = useCallback(
    async (payload: CreateGuardianConsentPayload) => {
      setIsSaving(true);
      try {
        const created = await recordStudentConsent(token, studentId, payload);
        setConsents((prev) => [created, ...prev]);
        return created;
      } finally {
        setIsSaving(false);
      }
    },
    [studentId, token],
  );

  const revoke = useCallback(
    async (consentId: string, reason: string) => {
      setIsSaving(true);
      try {
        const updated = await revokeGuardianConsent(token, consentId, reason);
        setConsents((prev) =>
          prev.map((item) => (item.id === consentId ? updated : item)),
        );
        return updated;
      } finally {
        setIsSaving(false);
      }
    },
    [token],
  );

  const exportPackage = useCallback(
    async (format: "json" | "zip" = "zip") => {
      const blob = await downloadStudentDsarPackage(token, studentId, format);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lgpd-aluno-${studentId}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
    [studentId, token],
  );

  return {
    consents,
    isLoading,
    isSaving,
    error,
    reload: load,
    addConsent,
    revoke,
    exportPackage,
  };
}
