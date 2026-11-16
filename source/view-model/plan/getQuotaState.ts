import type { PlanType } from "@/source/model/entities/plan/PlanType";

export type QuotaState = 'hidden' | 'normal' | 'warning' | 'limit';

export function getQuotaState(
  planType: PlanType | undefined,
  used = 0,
  max = 0,
): { state: QuotaState; percent: number } {
  if (!planType || planType === 'Publico' || max <= 0) {
    return { state: 'hidden', percent: 0 };
  }
  const percent = Math.floor((used / max) * 100);
  if (used >= max) {
    return { state: 'limit', percent };
  }
  if (percent >= 80) {
    return { state: 'warning', percent };
  }
  return { state: 'normal', percent };
}
