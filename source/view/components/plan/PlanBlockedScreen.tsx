"use client";

import React from "react";
import Link from "next/link";
import { AlertOctagon, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import { env } from "@/source/infrastructure/common/config/env";
import { isValidHttpUrl } from "./UpgradeModal";
import type { SubscriptionStatus } from "@/types/usuario";

export interface PlanBlockedScreenProps {
  status?: SubscriptionStatus;
}

export function PlanBlockedScreen({ status }: PlanBlockedScreenProps) {
  const { logout } = useAuth();
  const isCancelled = status === "Cancelled";
  const texts = isCancelled
    ? PLAN_TEXTS.blockedScreen.cancelled
    : PLAN_TEXTS.blockedScreen.suspended;

  const hasValidCheckout = isValidHttpUrl(env.checkoutUrl);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center max-w-lg mx-auto">
      <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-4">
        <AlertOctagon className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-brand-navy mb-2">
        {texts.title}
      </h1>
      <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
        {texts.message}
      </p>

      <div className="flex flex-col w-full sm:w-auto gap-3">
        {hasValidCheckout ? (
          <a
            href={env.checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md font-medium px-6 py-2.5 text-sm bg-brand-orange text-brand-navy hover:bg-brand-orange-dark transition-colors shadow-sm"
          >
            {PLAN_TEXTS.modal.cta.regularize}
          </a>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <Button disabled variant="secondary" className="cursor-not-allowed">
              {PLAN_TEXTS.modal.cta.regularize}
            </Button>
            <span className="text-xs text-muted-foreground">
              {PLAN_TEXTS.modal.cta.unavailable}
            </span>
          </div>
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
