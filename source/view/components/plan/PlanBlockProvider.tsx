"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { planEvents } from "@/source/infrastructure/plan/planEvents";
import type { PlanBlockEvent } from "@/source/model/entities/plan/BlockNoticeType";
import { UpgradeModal } from "./UpgradeModal";
import { useAuth } from "@/contexts/auth-context";

export function PlanBlockProvider({ children }: { children: React.ReactNode }) {
  const [currentNotice, setCurrentNotice] = useState<PlanBlockEvent | null>(null);
  const { token, fetchUser } = useAuth();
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

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && token) {
        const now = Date.now();
        if (now - lastFetchRef.current >= 30000) {
          lastFetchRef.current = now;
          fetchUser(token).catch((err) => {
            console.error(
              "Erro ao atualizar dados do usuário na visibilidade:",
              err
            );
          });
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [token, fetchUser]);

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
