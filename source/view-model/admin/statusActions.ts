import {
  SUBSCRIPTION_TRANSITION_MATRIX,
  type AvailableStatusActions,
} from "@/source/model/entities/admin/SubscriptionTransitionMatrix";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export function getAvailableStatusActions(
  _planType: PlanType | null | undefined,
  status: SubscriptionStatus | null | undefined,
  hasCurrentSubscription: boolean,
): AvailableStatusActions {
  if (!hasCurrentSubscription || !status) {
    return {
      canChangePlan: false,
      canChangeQuota: false,
      canExtend: false,
      canSuspend: false,
      canReactivate: false,
      canCancel: false,
    };
  }

  const allowedTransitions = SUBSCRIPTION_TRANSITION_MATRIX[status] ?? [];
  const isNotCancelled = status !== "Cancelled";

  return {
    canChangePlan: isNotCancelled,
    canChangeQuota: isNotCancelled,
    canExtend: isNotCancelled,
    canSuspend: allowedTransitions.includes("suspend"),
    canReactivate: allowedTransitions.includes("reactivate"),
    canCancel: allowedTransitions.includes("cancel"),
  };
}

export function isValidReason(reason: string): boolean {
  const len = reason.trim().length;
  return len >= 10 && len <= 500;
}
