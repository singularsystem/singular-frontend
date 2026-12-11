import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export type AdminStatusAction = "suspend" | "reactivate" | "cancel";

/**
 * Matriz de transições de Status_Assinatura permitidas pelo Painel_Admin (Requisito 8.1).
 * Espelha exatamente ISubscriptionTransitionCore no Backend.
 */
export const SUBSCRIPTION_TRANSITION_MATRIX: Record<
  SubscriptionStatus,
  readonly AdminStatusAction[]
> = {
  Active: ["suspend", "cancel"],
  PastDue: ["reactivate", "suspend", "cancel"],
  Suspended: ["reactivate", "cancel"],
  Cancelled: [],
} as const;

export interface AvailableStatusActions {
  canChangePlan: boolean;
  canChangeQuota: boolean;
  canExtend: boolean;
  canSuspend: boolean;
  canReactivate: boolean;
  canCancel: boolean;
}
