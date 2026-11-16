import type { FeatureId } from "@/source/model/entities/plan/FeatureMatrix";
import { FEATURE_MATRIX } from "@/source/model/entities/plan/FeatureMatrix";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";
import { getAccessMode } from "./getAccessMode";

export function canAccessFeature(
  planType: PlanType | undefined,
  planStatus: SubscriptionStatus | undefined,
  roles: readonly string[] | undefined | null,
  feature: FeatureId,
): boolean {
  const rule = FEATURE_MATRIX[feature];
  if (!rule) return false;

  const userRoles = Array.isArray(roles)
    ? roles.map((r) => (typeof r === 'string' ? r.toLowerCase() : ''))
    : [];
  const isAdmin = userRoles.includes('admin');
  const isLegacy = isAdmin || !planType || planType === 'Publico';

  // Planos privados podem ter roles próprias (ex.: alunosEscrita); Admin e Público usam `roles`.
  const allowedRoles = isLegacy ? rule.roles : (rule.privateRoles ?? rule.roles);
  if (!allowedRoles.some((r) => userRoles.includes(r.toLowerCase()))) {
    return false;
  }

  // Admin e Público legado (planType ausente ou 'Publico'): comportamento anterior, sem restrição nova.
  if (isLegacy) {
    return rule.plans === 'all' || rule.plans.includes('Publico') || isAdmin;
  }

  if (getAccessMode(planStatus) === 'blocked') {
    return feature === 'perfil';
  }

  return rule.plans === 'all' || rule.plans.includes(planType);
}
