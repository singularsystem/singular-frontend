"use client";

import { Users, ShieldCheck } from "lucide-react";
import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type { DashboardVisibility } from "@/source/model/entities/dashboard/DashboardVisibility";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";
import { useSchoolUsersSummary } from "@/source/view-model/dashboard/useSchoolUsersSummary";
import { QuotaIndicator } from "@/source/view/components/plan/QuotaIndicator";

export interface DashboardUsageBlockProps {
  visibility: DashboardVisibility;
  planType: PlanType | undefined;
  planStatus: SubscriptionStatus | undefined;
  roles: readonly string[];
}

export function DashboardUsageBlock({
  visibility,
  planType,
  planStatus,
  roles,
}: DashboardUsageBlockProps) {
  const schoolUsers = useSchoolUsersSummary(planType, roles);

  if (!visibility.usageBlock) {
    return null;
  }

  const effectiveStatus: SubscriptionStatus = planStatus ?? "Active";
  const statusLabel =
    DASHBOARD_TEXTS.usage.status[effectiveStatus] ?? effectiveStatus;

  return (
    <section
      aria-label={DASHBOARD_TEXTS.usage.heading}
      tabIndex={0}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-brand-ice px-4 py-3 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy"
    >
      <div className="flex flex-wrap items-center gap-3">
        <QuotaIndicator />

        {schoolUsers.status === "loading" && (
          <div
            data-testid="school-users-skeleton"
            role="progressbar"
            aria-label={DASHBOARD_TEXTS.usage.loadingUsers}
            className="h-6 w-36 animate-pulse rounded-full bg-brand-navy/10"
          />
        )}

        {schoolUsers.status === "ready" && (
          <div
            tabIndex={0}
            aria-label={`Usuários da escola: ${schoolUsers.label}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-brand-navy shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>{schoolUsers.label}</span>
          </div>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        tabIndex={0}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy rounded-md px-2 py-1"
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span>
          {DASHBOARD_TEXTS.usage.statusLabel}: {statusLabel}
        </span>
      </div>
    </section>
  );
}
