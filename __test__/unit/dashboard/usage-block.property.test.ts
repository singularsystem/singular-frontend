import fc from 'fast-check';
import { shouldFetchSchoolUsers } from '@/source/view-model/dashboard/useSchoolUsersSummary';
import { allPlans, sampleRoles } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 9: O contador de usuários só é consultado por SchoolAdmin de Empresa', () => {
  // Validates: Requirements 7.4, 7.5
  test('Property 9: shouldFetchSchoolUsers é verdadeiro sse planType === Empresa e role inclui schooladmin', () => {
    const caseVariantRoles = [
      ...sampleRoles,
      'SchoolAdmin',
      'SCHOOLADMIN',
      'sChOoLaDmIn',
    ];

    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(caseVariantRoles),
        (planType, roles) => {
          const result = shouldFetchSchoolUsers(planType, roles);
          const hasSchoolAdmin = roles.some((r) => r.toLowerCase() === 'schooladmin');
          const expected = planType === 'Empresa' && hasSchoolAdmin;
          expect(result).toBe(expected);
        },
      ),
      { numRuns: 100 },
    );
  });
});
