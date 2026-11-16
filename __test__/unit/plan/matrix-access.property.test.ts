import fc from 'fast-check';
import type { FeatureId } from '@/source/model/entities/plan/FeatureMatrix';
import { FEATURE_MATRIX } from '@/source/model/entities/plan/FeatureMatrix';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';
import { canAccessFeature, getAccessMode } from '@/source/view-model/plan';

const allFeatures = Object.keys(FEATURE_MATRIX) as FeatureId[];
const allPlans: (PlanType | undefined)[] = ['Standard', 'Golden', 'Empresa', 'Publico', undefined];
const allStatuses: (SubscriptionStatus | undefined)[] = ['Active', 'PastDue', 'Suspended', 'Cancelled', undefined];
const sampleRoles = [
  'admin',
  'teacher',
  'secretary',
  'socialwork',
  'psychologist',
  'psychopedagogue',
  'schooladmin',
  'autonomousprofessional',
  'coordinator',
  'principal',
  'municipalmanager',
];

describe('Feature: modulo-3-3-frontend-gating, Property 8 & 9: Matriz de features e modo de acesso', () => {
  test('Property 8: canAccessFeature coincide com a matriz e nunca restringe Público legado nem Admin', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allFeatures),
        fc.constantFrom(...allPlans),
        fc.constantFrom(...allStatuses),
        fc.subarray(sampleRoles),
        (feature, planType, planStatus, roles) => {
          const result = canAccessFeature(planType, planStatus, roles, feature);
          const rule = FEATURE_MATRIX[feature];

          const userRoles = roles.map((r) => r.toLowerCase());
          const isAdmin = userRoles.includes('admin');
          const isLegacy = isAdmin || !planType || planType === 'Publico';
          const allowedRoles = isLegacy ? rule.roles : (rule.privateRoles ?? rule.roles);

          const hasRole = allowedRoles.some((r) => userRoles.includes(r.toLowerCase()));
          if (!hasRole) {
            expect(result).toBe(false);
            return;
          }

          if (isLegacy) {
            const expectedLegacy = rule.plans === 'all' || rule.plans.includes('Publico') || isAdmin;
            expect(result).toBe(expectedLegacy);
            return;
          }

          const mode = getAccessMode(planStatus);
          if (mode === 'blocked') {
            expect(result).toBe(feature === 'perfil');
            return;
          }

          const expectedPrivate = rule.plans === 'all' || (planType ? rule.plans.includes(planType) : false);
          expect(result).toBe(expectedPrivate);
        },
      ),
      { numRuns: 100 },
    );
  });

  test('Property 9: getAccessMode mapeia o status corretamente', () => {
    fc.assert(
      fc.property(fc.constantFrom(...allStatuses), (status) => {
        const mode = getAccessMode(status);
        if (status === 'PastDue') {
          expect(mode).toBe('readOnly');
        } else if (status === 'Suspended' || status === 'Cancelled') {
          expect(mode).toBe('blocked');
        } else {
          expect(mode).toBe('full');
        }
      }),
      { numRuns: 100 },
    );
  });
});
