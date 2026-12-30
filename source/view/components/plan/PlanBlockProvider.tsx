"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { planEvents } from "@/source/infrastructure/plan/planEvents";
import { trialQuotaEvents } from "@/source/infrastructure/plan/trialQuotaEvents";
import type { PlanBlockEvent } from "@/source/model/entities/plan/BlockNoticeType";
import {
  buildTrialQuotaDisplayMessage,
  type TrialQuotaExceededPayload,
} from "@/source/view-model/plan/trialQuotaError";
import { UpgradeModal } from "./UpgradeModal";
import { useAuth } from "@/contexts/auth-context";
import { shouldFetchOnFocus } from "@/source/view-model/plan/shouldFetchOnFocus";
import {
  clearCheckoutPending,
  readCheckoutPending,
} from "@/source/view-model/plan/checkoutPendingStorage";

export function PlanBlockProvider({ children }: { children: React.ReactNode }) {
  const [currentNotice, setCurrentNotice] = useState<PlanBlockEvent | null>(
    null
  );
  const [trialQuotaNotice, setTrialQuotaNotice] =
    useState<TrialQuotaExceededPayload | null>(null);
  const { token, user, fetchUser } = useAuth();
  const lastFetchRef = useRef<number>(0);

  const safeFetchUser = useCallback(() => {
    if (!token) return;
    const now = Date.now();
    if (now - lastFetchRef.current >= 5000) {
      lastFetchRef.current = now;
      fetchUser(token).catch((err) => {
        console.error("Erro ao atualizar dados do usuário:", err);
      });
    }
  }, [token, fetchUser]);

  useEffect(() => {
    const unsubscribe = planEvents.subscribe((event) => {
      setCurrentNotice(event);
      safeFetchUser();
    });
    return unsubscribe;
  }, [safeFetchUser]);

  // Req 2.3–2.5: TRIAL_QUOTA_EXCEEDED exibe Mensagem_Cota_Inicial sem abrir modal de upgrade e preservando estado da tela
  useEffect(() => {
    const unsubscribe = trialQuotaEvents.subscribe((payload) => {
      setTrialQuotaNotice(payload);
    });
    return unsubscribe;
  }, []);

  // Req 7.2: ao voltar ao foco, chama fetchUser apenas se decorreram >= 30s desde a última chamada
  useEffect(() => {
    const triggerFocusRefetch = () => {
      if (!token) return;
      const now = Date.now();
      if (shouldFetchOnFocus(lastFetchRef.current, now)) {
        lastFetchRef.current = now;
        fetchUser(token).catch((err) => {
          console.error(
            "Erro ao atualizar dados do usuário na visibilidade:",
            err
          );
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        triggerFocusRefetch();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", triggerFocusRefetch);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", triggerFocusRefetch);
    };
  }, [token, fetchUser]);

  // Req 7.13: limpa Registro_Checkout_Pendente quando planType ou planStatus muda após fetchUser
  useEffect(() => {
    if (!user?.planType && !user?.planStatus) return;
    const pending = readCheckoutPending();
    if (!pending) return;

    const currentPlanType = user.planType ?? "";
    const currentPlanStatus = user.planStatus ?? "";
    if (
      currentPlanType !== pending.planType ||
      currentPlanStatus !== pending.planStatus
    ) {
      clearCheckoutPending();
    }
  }, [user?.planType, user?.planStatus]);

  const handleClose = useCallback(() => {
    setCurrentNotice(null);
  }, []);

  return (
    <>
      {trialQuotaNotice && (
        <div
          role="alert"
          data-testid="trial-quota-exceeded-banner"
          className="fixed bottom-16 left-3 right-3 sm:bottom-20 sm:right-4 sm:left-auto z-50 sm:max-w-md rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-brand-navy shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="leading-relaxed">
              {buildTrialQuotaDisplayMessage(trialQuotaNotice)}
            </p>
            <button
              type="button"
              aria-label="Fechar aviso de cota inicial"
              onClick={() => setTrialQuotaNotice(null)}
              className="shrink-0 rounded px-2 py-0.5 text-xs font-semibold text-brand-navy hover:bg-amber-200/70"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
      {children}
      <UpgradeModal notice={currentNotice} onClose={handleClose} />
    </>
  );
}
