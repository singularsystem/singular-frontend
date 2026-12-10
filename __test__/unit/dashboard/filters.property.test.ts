import fc from 'fast-check';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import { sanitizeDashboardFilters } from '@/source/view-model/dashboard/sanitizeDashboardFilters';
import { allPlans, dashboardFiltersArb, sampleRoles } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 6: A sanitização de filtros remove só a geografia', () => {
  // Validates: Requirements 4.3, 4.4, 4.5
  test('Property 6: remove state/city/schoolID sse sendGeographicFilters é falso e preserva o restante', () => {
    fc.assert(
      fc.property(
        dashboardFiltersArb,
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        (filters, planType, roles) => {
          const visibility = getDashboardVisibility(planType, roles);
          const sanitized = sanitizeDashboardFilters(filters, visibility);

          if (visibility.sendGeographicFilters) {
            expect(sanitized).toBe(filters);
          } else {
            expect(sanitized.state).toBeUndefined();
            expect(sanitized.city).toBeUndefined();
            expect(sanitized.schoolID).toBeUndefined();

            // Demais campos mantidos intactos
            expect(sanitized.sex).toBe(filters.sex);
            expect(sanitized.minimalAge).toBe(filters.minimalAge);
            expect(sanitized.maximumAge).toBe(filters.maximumAge);
            expect(sanitized.registrationType).toBe(filters.registrationType);
            expect(sanitized.disability).toBe(filters.disability);
            expect(sanitized.month).toBe(filters.month);
            expect(sanitized.year).toBe(filters.year);
          }

          // Idempotência
          expect(sanitizeDashboardFilters(sanitized, visibility)).toEqual(sanitized);
        },
      ),
      { numRuns: 100 },
    );
  });
});
