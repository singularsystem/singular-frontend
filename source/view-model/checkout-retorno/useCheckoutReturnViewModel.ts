"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  firstAccessRepository,
  type IFirstAccessRepository,
} from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";
import type { CheckoutPendingRecord } from "@/source/model/entities/first-access/FirstAccessTypes";
import {
  clearCheckoutPending,
  readCheckoutPending,
} from "@/source/view-model/plan/checkoutPendingStorage";
import {
  createInitialPollingState,
  MAX_POLLING_ATTEMPTS,
  POLLING_INTERVAL_MS,
  pollingReducer,
} from "./pollingReducer";

const PLAN_LABELS: Record<string, string> = {
  Standard: "Standard",
  Golden: "Golden",
  Empresa: "Empresa",
  Publico: "Público",
};

export function formatPlanLabel(planType?: string | null): string {
  if (!planType) return "Seu plano";
  return PLAN_LABELS[planType] ?? planType;
}

export function useCheckoutReturnViewModel(
  repository: Pick<IFirstAccessRepository, "fetchMeStatus"> = firstAccessRepository,
  intervalMs: number = POLLING_INTERVAL_MS
) {
  const { token, user, fetchUser } = useAuth();
  const pendingRef = useRef<CheckoutPendingRecord | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [cycleId, setCycleId] = useState(0);

  const [state, dispatch] = useReducer(
    pollingReducer,
    false,
    createInitialPollingState
  );

  // Lê o registro uma única vez ao montar
  useEffect(() => {
    const pending = readCheckoutPending();
    pendingRef.current = pending;
    if (pending) {
      dispatch({ type: "RETRY" });
    } else {
      dispatch({
        type: "NO_RECORD",
        planType: user?.planType ?? null,
        planStatus: user?.planStatus ?? null,
      });
    }
    setInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sem registro válido: chama fetchUser uma única vez
  useEffect(() => {
    if (!initialized || !token) return;
    if (pendingRef.current) return;

    let cancelled = false;
    (async () => {
      await fetchUser(token);
      if (cancelled) return;
      const me = await repository.fetchMeStatus(token);
      if (cancelled) return;
      if (me.ok) {
        dispatch({
          type: "NO_RECORD",
          planType: me.planType ?? null,
          planStatus: me.planStatus ?? null,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchUser, initialized, repository, token]);

  // Com registro válido: consulta imediatamente e a cada 5s até 12 tentativas
  useEffect(() => {
    if (!initialized || !token) return;
    const pending = pendingRef.current;
    if (!pending) return;

    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let localState = createInitialPollingState(true, MAX_POLLING_ATTEMPTS);

    const runAttempt = async () => {
      if (cancelled || localState.status !== "polling") return;

      const res = await repository.fetchMeStatus(token);
      if (cancelled) return;

      const outcome =
        res.ok && res.planType && res.planStatus
          ? ({
              type: "ok",
              planType: res.planType,
              planStatus: res.planStatus,
            } as const)
          : ({ type: "error" } as const);

      localState = pollingReducer(localState, {
        type: "POLL_RESULT",
        outcome,
        pending,
      });

      dispatch({
        type: "POLL_RESULT",
        outcome,
        pending,
      });

      if (localState.status === "changed") {
        clearCheckoutPending();
        pendingRef.current = null;
        await fetchUser(token);
        return;
      }

      if (localState.status === "polling" && !cancelled) {
        timerId = setTimeout(runAttempt, intervalMs);
      }
    };

    runAttempt();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [cycleId, fetchUser, initialized, intervalMs, repository, token]);

  const handleRetry = useCallback(() => {
    const pending = readCheckoutPending();
    pendingRef.current = pending;
    if (!pending) {
      dispatch({
        type: "NO_RECORD",
        planType: user?.planType ?? null,
        planStatus: user?.planStatus ?? null,
      });
      return;
    }
    dispatch({ type: "RETRY" });
    setCycleId((c) => c + 1);
  }, [user?.planStatus, user?.planType]);

  const displayAttempt = Math.max(1, Math.min(state.attempt || 1, state.maxAttempts));
  const resolvedPlanName = formatPlanLabel(
    state.detectedPlanType ?? user?.planType
  );

  return {
    initialized,
    status: state.status,
    attempt: displayAttempt,
    maxAttempts: state.maxAttempts,
    planName: resolvedPlanName,
    planStatus: state.detectedPlanStatus ?? user?.planStatus ?? null,
    retry: handleRetry,
  };
}
