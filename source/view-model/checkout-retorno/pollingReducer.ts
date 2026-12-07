import type { CheckoutPendingRecord } from "@/source/model/entities/first-access/FirstAccessTypes";

export const MAX_POLLING_ATTEMPTS = 12;
export const POLLING_INTERVAL_MS = 5_000;

export type CheckoutReturnPollingStatus =
  | "polling"
  | "changed"
  | "exhausted"
  | "no-record";

export interface CheckoutReturnPollingState {
  status: CheckoutReturnPollingStatus;
  attempt: number;
  maxAttempts: number;
  detectedPlanType: string | null;
  detectedPlanStatus: string | null;
}

export type CheckoutReturnPollOutcome =
  | { type: "ok"; planType: string; planStatus: string }
  | { type: "error" };

export type CheckoutReturnPollingAction =
  | {
      type: "POLL_RESULT";
      outcome: CheckoutReturnPollOutcome;
      pending: CheckoutPendingRecord;
    }
  | { type: "RETRY" }
  | { type: "NO_RECORD"; planType?: string | null; planStatus?: string | null };

export function createInitialPollingState(
  hasValidPendingRecord: boolean,
  maxAttempts: number = MAX_POLLING_ATTEMPTS
): CheckoutReturnPollingState {
  return {
    status: hasValidPendingRecord ? "polling" : "no-record",
    attempt: 0,
    maxAttempts,
    detectedPlanType: null,
    detectedPlanStatus: null,
  };
}

export function pollingReducer(
  state: CheckoutReturnPollingState,
  action: CheckoutReturnPollingAction
): CheckoutReturnPollingState {
  if (action.type === "NO_RECORD") {
    return {
      ...state,
      status: "no-record",
      detectedPlanType: action.planType ?? state.detectedPlanType,
      detectedPlanStatus: action.planStatus ?? state.detectedPlanStatus,
    };
  }

  if (action.type === "RETRY") {
    return {
      ...state,
      status: "polling",
      attempt: 0,
      detectedPlanType: null,
      detectedPlanStatus: null,
    };
  }

  // Já encerrou: nenhuma tentativa adicional altera o estado nem ultrapassa maxAttempts
  if (state.status !== "polling") {
    return state;
  }

  const nextAttempt = Math.min(state.attempt + 1, state.maxAttempts);

  if (action.outcome.type === "ok") {
    const planChanged =
      action.outcome.planType !== action.pending.planType ||
      action.outcome.planStatus !== action.pending.planStatus;

    if (planChanged) {
      return {
        ...state,
        status: "changed",
        attempt: nextAttempt,
        detectedPlanType: action.outcome.planType,
        detectedPlanStatus: action.outcome.planStatus,
      };
    }
  }

  if (nextAttempt >= state.maxAttempts) {
    return {
      ...state,
      status: "exhausted",
      attempt: nextAttempt,
    };
  }

  return {
    ...state,
    status: "polling",
    attempt: nextAttempt,
  };
}
