import { useMemo } from 'react';
import { useAuth } from '@/contexts/auth-context';
import type { DashboardVisibility } from '@/source/model/entities/dashboard/DashboardVisibility';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';
import { getDashboardVisibility } from './getDashboardVisibility';

export interface DashboardVisibilityHookResult {
  visibility: DashboardVisibility;
  isResolved: boolean;
  planType: PlanType | undefined;
  planStatus: SubscriptionStatus | undefined;
  roles: readonly string[];
  userFullName: string;
}

const EMPTY_ROLES: readonly string[] = [];

export function useDashboardVisibility(): DashboardVisibilityHookResult {
  let user: {
    planType?: PlanType;
    planStatus?: SubscriptionStatus;
    roles?: string[];
    fullName?: string;
  } | null = null;
  let isLoading = false;

  try {
    const auth = useAuth();
    user = auth.user;
    isLoading = auth.isLoading;
  } catch {
    // Fallback fora de AuthProvider (ex.: em testes unitários)
  }

  const isResolved = !isLoading && user != null;
  const planType = user?.planType;
  const planStatus = user?.planStatus;
  const roles = user?.roles ?? EMPTY_ROLES;
  const rolesKey = roles.join(',');
  const userFullName = user?.fullName ?? '';

  const visibility = useMemo(
    () => getDashboardVisibility(planType, roles),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planType, rolesKey],
  );

  return {
    visibility,
    isResolved,
    planType,
    planStatus,
    roles,
    userFullName,
  };
}
