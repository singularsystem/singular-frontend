"use client";

import React from "react";
import { Users } from "lucide-react";
import { usePlanStatus } from "@/source/view-model/plan";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import { cn } from "@/lib/utils";

export interface QuotaIndicatorProps {
  className?: string;
}

export function QuotaIndicator({ className }: QuotaIndicatorProps) {
  const { quota } = usePlanStatus();

  if (quota.state === "hidden") return null;

  const label = PLAN_TEXTS.quotaIndicator.format(quota.used, quota.max);

  const stateStyles = {
    normal:
      "bg-brand-ice text-brand-navy border-border",
    warning:
      "bg-brand-orange/15 text-brand-orange-dark border-brand-orange/40 font-semibold",
    limit:
      "bg-destructive/15 text-destructive border-destructive/40 font-bold",
  };

  return (
    <div
      role="status"
      aria-label={`Cota de alunos: ${label}`}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border shadow-sm transition-colors",
        stateStyles[quota.state],
        className
      )}
    >
      <Users className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </div>
  );
}
