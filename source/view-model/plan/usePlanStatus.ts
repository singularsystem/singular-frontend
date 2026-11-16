import { useAuth } from '@/contexts/auth-context';
import type { PlanType, SubscriptionStatus } from '@/types/usuario';
import { getAccessMode, type AccessMode } from './getAccessMode';
import { getQuotaState, type QuotaState } from './getQuotaState';

export interface PlanStatusResult {
  planType?: PlanType;
  status?: SubscriptionStatus;
  accessMode: AccessMode;
  isReadOnly: boolean;
  isBlocked: boolean;
  isPrivatePlan: boolean;
  quota: {
    used: number;
    max: number;
    percent: number;
    state: QuotaState;
  };
}

export function usePlanStatus(): PlanStatusResult {
  let user: any = null;
  try {
    const auth = useAuth();
    user = auth.user;
  } catch {
    // Fallback when outside AuthProvider (e.g. in tests)
  }

  const planType = user?.planType as PlanType | undefined;
  const status = user?.planStatus as SubscriptionStatus | undefined;
  const accessMode = getAccessMode(status);
  const isReadOnly = accessMode === 'readOnly';
  const isBlocked = accessMode === 'blocked';
  const isPrivatePlan =
    planType === 'Standard' || planType === 'Golden' || planType === 'Empresa';

  const used = user?.quotaUsed ?? 0;
  const max = user?.quotaDocuments ?? 0;
  const percent = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;
  const state = getQuotaState(planType, used, max);

  return {
    planType,
    status,
    accessMode,
    isReadOnly,
    isBlocked,
    isPrivatePlan,
    quota: {
      used,
      max,
      percent,
      state,
    },
  };
}
