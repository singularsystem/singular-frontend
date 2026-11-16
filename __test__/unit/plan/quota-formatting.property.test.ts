import fc from 'fast-check';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import {
  formatOptionalText,
  formatUsersCounter,
  getQuotaState,
} from '@/source/view-model/plan';

const allPlans: (PlanType | undefined)[] = ['Standard', 'Golden', 'Empresa', 'Publico', undefined];

describe('Feature: modulo-3-3-frontend-gating, Property 14 & 15: Cota e formatações', () => {
  test('Property 14: Estado do QuotaIndicator é função de plano, uso e limite', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: 0, max: 1000 }),
        (planType, used, max) => {
          const { state, percent } = getQuotaState(planType, used, max);

          if (!planType || planType === 'Publico' || max <= 0) {
            expect(state).toBe('hidden');
            expect(percent).toBe(0);
            return;
          }

          const expectedPercent = Math.floor((used / max) * 100);
          expect(percent).toBe(expectedPercent);

          if (used >= max) {
            expect(state).toBe('limit');
          } else if (expectedPercent >= 80) {
            expect(state).toBe('warning');
          } else {
            expect(state).toBe('normal');
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test('Property 15: Contador de usuários e texto de campo ausente são formatações totais', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: -10, max: 1000 }),
        (used, max) => {
          const formatted = formatUsersCounter(used, max);
          if (max <= 0) {
            expect(formatted).toBe(`${used} usuários (ilimitado)`);
          } else {
            expect(formatted).toBe(`${used} de ${max} usuários`);
          }
        },
      ),
      { numRuns: 100 },
    );

    fc.assert(
      fc.property(fc.option(fc.string(), { nil: undefined }), (str) => {
        const formatted = formatOptionalText(str);
        if (typeof str !== 'string' || str.trim().length === 0) {
          expect(formatted).toBe('—');
        } else {
          expect(formatted).toBe(str.trim());
        }
      }),
      { numRuns: 100 },
    );
  });
});
