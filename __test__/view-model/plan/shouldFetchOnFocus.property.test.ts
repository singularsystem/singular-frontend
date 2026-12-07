import fc from "fast-check";
import {
  FOCUS_REFETCH_MIN_INTERVAL_MS,
  shouldFetchOnFocus,
} from "@/source/view-model/plan/shouldFetchOnFocus";

describe("shouldFetchOnFocus (Property 15)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 15: PlanBlockProvider só busca o usuário quando o intervalo mínimo decorreu
  // Validates: Requirements 7.2
  it("returns true iff now - lastFetch >= 30000ms for any sequence of focus timestamps", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1_700_000_000_000, max: 1_800_000_000_000 }),
        fc.array(fc.integer({ min: 0, max: 60_000 }), {
          minLength: 1,
          maxLength: 20,
        }),
        (startTs, deltas) => {
          let lastFetch = startTs;
          let current = startTs;

          for (const delta of deltas) {
            current += delta;
            const decision = shouldFetchOnFocus(lastFetch, current);
            const expected =
              current - lastFetch >= FOCUS_REFETCH_MIN_INTERVAL_MS;

            expect(decision).toBe(expected);
            if (decision) {
              lastFetch = current;
            }
          }
        }
      ),
      { numRuns: 150 }
    );
  });
});
