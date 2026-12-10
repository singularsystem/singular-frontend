import fc from 'fast-check';
import {
  normalizeDashboardSummary,
  RESTRICTED_SUMMARY_KEYS,
} from '@/source/view-model/dashboard/normalizeDashboardSummary';
import { summaryWithAbsentRestrictedKeysArb } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 10: A tela tolera qualquer subconjunto de campos restritos ausentes', () => {
  // Validates: Requirements 8.10
  test('Property 10: normalizeDashboardSummary não lança erro, devolve neutros finitos e registra chaves ausentes', () => {
    fc.assert(
      fc.property(summaryWithAbsentRestrictedKeysArb, ({ summary, absentKeys }) => {
        const normalized = normalizeDashboardSummary(summary);

        expect(normalized.absent.size).toBe(absentKeys.length);
        for (const k of absentKeys) {
          expect(normalized.absent.has(k)).toBe(true);
        }
        for (const k of RESTRICTED_SUMMARY_KEYS) {
          if (!absentKeys.includes(k)) {
            expect(normalized.absent.has(k)).toBe(false);
          }
        }

        expect(Number.isFinite(normalized.totalStudents)).toBe(true);
        expect(Number.isFinite(normalized.totalReports)).toBe(true);
        expect(Number.isFinite(normalized.totalSchools)).toBe(true);
        expect(Number.isFinite(normalized.totalConfiguredStudentsAcrossCities)).toBe(true);
        expect(Number.isFinite(normalized.selectedCityCoveragePercentage)).toBe(true);
        expect(typeof normalized.numberOfProfessionalsPerArea).toBe('object');
        expect(typeof normalized.numberOfStudentsPerSchool).toBe('object');
        expect(Array.isArray(normalized.reports)).toBe(true);
      }),
      { numRuns: 100 },
    );
  });
});
