import fc from 'fast-check';
import { getCardsLayout } from '@/source/view-model/dashboard/getCardsLayout';

function extractCols(gridClass: string): number {
  const match = gridClass.match(/lg:grid-cols-(\d+)/);
  return match ? Number(match[1]) : 0;
}

function extractSpan(spanClass?: string): number {
  if (!spanClass) return 1;
  const match = spanClass.match(/lg:col-span-(\d+)/);
  return match ? Number(match[1]) : 1;
}

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 2: O layout dos cartões não deixa espaços e preserva o Público', () => {
  // Validates: Requirements 2.5, 2.6, 2.7
  test('Property 2: grade não deixa espaços vazios e preserva literais do Público/Admin', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        fc.boolean(),
        fc.boolean(),
        (visibleCount, baselineSet, comparativo) => {
          const layout = getCardsLayout({ visibleCount, baselineSet, comparativo });

          if (baselineSet) {
            if (comparativo) {
              expect(layout.gridClass).toBe(
                'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
              );
              expect(layout.wideClass).toContain('lg:col-span-5');
            } else {
              expect(layout.gridClass).toBe(
                'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3',
              );
              expect(layout.wideClass).toContain('lg:col-span-3');
            }
            expect(layout.lastCardSpanClass).toBeUndefined();
            return;
          }

          const cols = extractCols(layout.gridClass);
          expect([3, 4, 5]).toContain(cols);
          expect(layout.wideClass).toContain(`lg:col-span-${cols}`);

          const lastSpan = extractSpan(layout.lastCardSpanClass);
          const totalCells = visibleCount - 1 + lastSpan;
          expect(totalCells % cols).toBe(0);

          if (visibleCount === 7) {
            expect(cols).toBe(4);
            expect(lastSpan).toBe(2);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
