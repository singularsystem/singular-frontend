import fc from 'fast-check';
import { getDashboardTabs, resolveActiveTab } from '@/source/view-model/dashboard/getDashboardTabs';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import { allPlans, sampleRoles } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 4: A aba ativa sempre existe', () => {
  // Validates: Requirements 3.7, 3.8
  test('Property 4: resolveActiveTab devolve stored se existir em tabs e overview caso contrário', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        fc.oneof(fc.constantFrom('overview', 'analytics', 'reports', 'invalid', ''), fc.string()),
        (planType, roles, stored) => {
          const vis = getDashboardVisibility(planType, roles);
          const tabs = getDashboardTabs(vis);
          const active = resolveActiveTab(stored, tabs);

          expect(tabs.some((t) => t.id === active)).toBe(true);
          if (tabs.some((t) => t.id === stored)) {
            expect(active).toBe(stored);
          } else {
            expect(active).toBe('overview');
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
