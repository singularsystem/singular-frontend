import type { PlanType } from "@/source/model/entities/plan/PlanType";

export interface PlanQuotaDefaults {
  quotaDocuments: number;
  maxUsers: number;
}

export function getQuotaDefaults(planType: PlanType): PlanQuotaDefaults {
  switch (planType) {
    case "Standard":
      return { quotaDocuments: 5, maxUsers: 0 };
    case "Golden":
      return { quotaDocuments: 0, maxUsers: 0 };
    case "Empresa":
      return { quotaDocuments: 0, maxUsers: 5 };
    case "Publico":
    default:
      return { quotaDocuments: 0, maxUsers: 0 };
  }
}
