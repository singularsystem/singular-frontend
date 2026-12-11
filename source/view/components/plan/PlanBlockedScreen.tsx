"use client";

import React from "react";
import Link from "next/link";
import { AlertOctagon, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import { env } from "@/source/infrastructure/common/config/env";
import { buildCheckoutUrl } from "@/source/view-model/plan/buildCheckoutUrl";
import { saveCheckoutPending } from "@/source/view-model/plan/checkoutPendingStorage";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export interface PlanBlockedScreenProps {
  status?: SubscriptionStatus;
}

export function PlanBlockedScreen({ status }: PlanBlockedScreenProps) {
  const { logout, user } = useAuth();
  const isCancelled = status === "Cancelled";
  const texts = isCancelled
    ? PLAN_TEXTS.blockedScreen.cancelled
    : PLAN_TEXTS.blockedScreen.suspended;

  const currentPlan = user?.planType ?? "Standard";
  const effectiveStatus = status ?? user?.planStatus ?? "Suspended";
  const userEmail =
    typeof user?.email === "string" && user.email.trim().length > 0
      ? user.email
      : null;

  const selection = buildCheckoutUrl({
    planoAtual: currentPlan,
    motivoBloqueio: "regularize-suspended",
    estadoAssinatura: effectiveStatus === "PastDue" ? "PastDue" : "Suspended",
    variaveis: env.getCheckoutVars(),
    emailConta: userEmail,
  });

  const handleCheckoutClick = () => {
    saveCheckoutPending({
      planType: currentPlan,
      planStatus: effectiveStatus,
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center max-w-lg mx-auto">
      <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-4">
        <AlertOctagon className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-brand-navy mb-2">
        {texts.title}
      </h1>
      <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
        {texts.message}
      </p>

      {selection.url && (
        <div className="w-full rounded-lg border border-brand-orange/40 bg-brand-ice p-3 text-xs text-brand-navy mb-5">
          {userEmail ? (
            <p>
              Conta logada: <strong className="break-all">{userEmail}</strong>.
              Use o mesmo e-mail no checkout do Kiwify para reativar esta conta.
            </p>
          ) : (
            <p>
              Use o mesmo e-mail da sua conta no checkout do Kiwify para
              reativar sua assinatura.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col w-full sm:w-auto gap-3">
        {selection.url ? (
          <a
            href={selection.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCheckoutClick}
            className="inline-flex items-center justify-center rounded-md font-medium px-6 py-2.5 text-sm bg-brand-orange text-brand-navy hover:bg-brand-orange-dark transition-colors shadow-sm"
          >
            {PLAN_TEXTS.modal.cta.regularize}
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">
            {PLAN_TEXTS.modal.cta.unavailable}
          </span>
        )}

        <div className="flex items-center justify-center gap-4 mt-2">
          <Link
            href="/perfil"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-navy hover:underline"
          >
            <User className="h-4 w-4" />
            {PLAN_TEXTS.blockedScreen.perfilLink}
          </Link>
          <span className="text-muted-foreground">•</span>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive hover:underline"
          >
            <LogOut className="h-4 w-4" />
            {PLAN_TEXTS.blockedScreen.logoutButton}
          </button>
        </div>
      </div>
    </div>
  );
}
