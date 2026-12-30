export type GuardianLegalBasis =
  | "GuardianConsent_Art14"
  | "PublicPolicy_Art7III"
  | "HealthProtection_Art11IIf"
  | "LegalObligation_Art7II";

export interface GuardianConsentItem {
  id: string;
  studentId: string;
  legalBasis: GuardianLegalBasis | string;
  guardianName: string;
  guardianRelationship: string;
  guardianDocumentHashPrefix: string;
  consentTermVersion: string;
  grantedAtUtc: string;
  revokedAtUtc?: string | null;
  revocationReason?: string | null;
  evidenceAttachmentId?: string | null;
  recordedByUserId: string;
}

export interface CreateGuardianConsentPayload {
  legalBasis: GuardianLegalBasis;
  guardianName: string;
  guardianRelationship: string;
  guardianDocument: string;
  consentTermVersion?: string;
}

export const LEGAL_BASIS_LABELS: Record<string, string> = {
  GuardianConsent_Art14: "Consentimento do responsável (Art. 14)",
  PublicPolicy_Art7III: "Política pública educacional (Art. 7º, III)",
  HealthProtection_Art11IIf: "Tutela da saúde (Art. 11, II, f)",
  LegalObligation_Art7II: "Obrigação legal/regulatória (Art. 7º, II)",
};
