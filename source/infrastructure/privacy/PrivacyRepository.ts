import { buildAuthHeaders } from "@/lib/auth-headers";
import type {
  CreateGuardianConsentPayload,
  GuardianConsentItem,
} from "@/source/model/privacy/PrivacyTypes";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  errorCode?: string;
  data?: T;
}

export async function listStudentConsents(
  token: string | null,
  studentId: string,
): Promise<GuardianConsentItem[]> {
  const res = await fetch(
    `${apiUrl}/api/v1/privacy/students/${studentId}/consents`,
    {
      credentials: "include",
      headers: buildAuthHeaders(token),
      cache: "no-store",
    },
  );
  const body = (await res.json().catch(() => null)) as ApiEnvelope<
    GuardianConsentItem[]
  > | null;
  if (!res.ok || !body?.success) {
    throw new Error(body?.message || "Falha ao carregar consentimentos LGPD.");
  }
  return body.data ?? [];
}

export async function recordStudentConsent(
  token: string | null,
  studentId: string,
  payload: CreateGuardianConsentPayload,
): Promise<GuardianConsentItem> {
  const res = await fetch(
    `${apiUrl}/api/v1/privacy/students/${studentId}/consents`,
    {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(token, {
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(payload),
    },
  );
  const body = (await res
    .json()
    .catch(() => null)) as ApiEnvelope<GuardianConsentItem> | null;
  if (!res.ok || !body?.success || !body.data) {
    throw new Error(body?.message || "Falha ao registrar consentimento LGPD.");
  }
  return body.data;
}

export async function revokeGuardianConsent(
  token: string | null,
  consentId: string,
  reason: string,
): Promise<GuardianConsentItem> {
  const res = await fetch(
    `${apiUrl}/api/v1/privacy/consents/${consentId}/revoke`,
    {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(token, {
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ reason }),
    },
  );
  const body = (await res
    .json()
    .catch(() => null)) as ApiEnvelope<GuardianConsentItem> | null;
  if (!res.ok || !body?.success || !body.data) {
    throw new Error(body?.message || "Falha ao revogar consentimento LGPD.");
  }
  return body.data;
}

export async function downloadStudentDsarPackage(
  token: string | null,
  studentId: string,
  format: "json" | "zip" = "zip",
): Promise<Blob> {
  const res = await fetch(
    `${apiUrl}/api/v1/privacy/students/${studentId}/export?format=${format}`,
    {
      credentials: "include",
      headers: buildAuthHeaders(token),
    },
  );
  if (!res.ok) {
    throw new Error("Falha ao exportar pacote LGPD do titular.");
  }
  return res.blob();
}
