"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { usePlanAccess } from "@/source/view-model/plan/usePlanAccess";
import { usePlanStatus } from "@/source/view-model/plan/usePlanStatus";
import { toast } from "@/hooks/use-toast";
import type { FeatureId } from "@/source/model/entities/plan/FeatureMatrix";

export interface PlanGuardProps {
  feature: FeatureId;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
  showToast?: boolean;
  scope?: "all" | "privatePlans";
}

export function PlanGuard({
  feature,
  children,
  fallback,
  redirectTo = "/dashboard",
  showToast = true,
  scope = "all",
}: PlanGuardProps) {
  const router = useRouter();
  const { allowed, isLoading } = usePlanAccess(feature);
  const { isPrivatePlan } = usePlanStatus();
  const hasRedirectedRef = useRef(false);

  const isEnforced = scope === "all" || isPrivatePlan;

  useEffect(() => {
    if (!isLoading && isEnforced && !allowed && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      if (showToast) {
        toast({
          title: "Acesso indisponível",
          description: "Este recurso não está disponível no seu plano atual.",
          variant: "warning",
        });
      }
      router.replace(redirectTo);
    }
  }, [isLoading, isEnforced, allowed, redirectTo, showToast, router]);

  if (isLoading) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-[40vh] p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-navy" />
        </div>
      )
    );
  }

  if (isEnforced && !allowed) {
    return fallback || null;
  }

  return <>{children}</>;
}
