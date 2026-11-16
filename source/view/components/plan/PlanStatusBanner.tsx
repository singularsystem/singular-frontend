"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import { usePlanStatus } from "@/source/view-model/plan";

export function PlanStatusBanner() {
  const { isReadOnly } = usePlanStatus();

  if (!isReadOnly) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-brand-orange/15 border-b border-brand-orange/30 px-4 py-2 text-sm text-brand-navy flex items-center justify-center gap-2 font-medium"
    >
      <AlertTriangle className="h-4 w-4 text-brand-orange-dark shrink-0" />
      <span>{PLAN_TEXTS.banner.pastDue}</span>
    </div>
  );
}
