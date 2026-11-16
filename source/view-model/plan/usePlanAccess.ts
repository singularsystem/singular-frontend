import { useAuth } from '@/contexts/auth-context';
import type { FeatureId } from '@/source/model/entities/plan/FeatureMatrix';
import { canAccessFeature } from './canAccessFeature';

export function usePlanAccess(feature: FeatureId): { allowed: boolean; isLoading: boolean } {
  let user: any = null;
  let isLoading = false;
  try {
    const auth = useAuth();
    user = auth.user;
    isLoading = auth.isLoading;
  } catch {
    // Fallback when outside AuthProvider (e.g. in tests)
  }

  if (isLoading || !user) {
    return { allowed: false, isLoading };
  }

  const allowed = canAccessFeature(user.planType, user.planStatus, user.roles, feature);
  return { allowed, isLoading: false };
}
