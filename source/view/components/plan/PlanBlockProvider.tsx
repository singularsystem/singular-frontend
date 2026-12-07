"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { planEvents } from "@/source/infrastructure/plan/planEvents";
import type { PlanBlockEvent } from "@/source/model/entities/plan/BlockNoticeType";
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
      {children}
      <UpgradeModal notice={currentNotice} onClose={handleClose} />
    </>
  );
}
