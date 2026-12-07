import fc from "fast-check";
import {
  createInitialPollingState,
  MAX_POLLING_ATTEMPTS,
  pollingReducer,
  type CheckoutReturnPollOutcome,
} from "@/source/view-model/checkout-retorno/pollingReducer";

describe("pollingReducer (Property 16)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 16: Polling de retorno do checkout para exatamente quando a mudança é detectada ou o limite se esgota
  // Validates: Requirements 7.5, 7.6, 7.7, 7.8, 7.9
  it("stops immediately on first detected plan change or at attempt 12, never exceeding 12 attempts", () => {
    const pending = {
      planType: "Standard",
      planStatus: "Active",
      startedAt: 1_750_000_000_000,
    };

    const outcomeArb: fc.Arbitrary<CheckoutReturnPollOutcome> = fc.oneof(
      fc.constant({ type: "error" as const }),
      fc.constant({
        type: "ok" as const,
        planType: "Standard",
        planStatus: "Active",
      }),
      fc.constant({
        type: "ok" as const,
        planType: "Golden",
        planStatus: "Active",
      }),
      fc.constant({
        type: "ok" as const,
        planType: "Empresa",
        planStatus: "Active",
      }),
      fc.constant({
        type: "ok" as const,
        planType: "Standard",
        planStatus: "Suspended",
      })
    );

    fc.assert(
      fc.property(
        fc.array(outcomeArb, { minLength: 1, maxLength: 16 }),
        (outcomes) => {
          let state = createInitialPollingState(true, MAX_POLLING_ATTEMPTS);

          let firstChangeIndex = -1;
          for (let i = 0; i < Math.min(outcomes.length, MAX_POLLING_ATTEMPTS); i++) {
            const o = outcomes[i];
            if (
              o.type === "ok" &&
              (o.planType !== pending.planType ||
                o.planStatus !== pending.planStatus)
            ) {
              firstChangeIndex = i;
              break;
            }
          }

          for (const outcome of outcomes) {
            state = pollingReducer(state, {
              type: "POLL_RESULT",
              outcome,
              pending,
            });
            expect(state.attempt).toBeLessThanOrEqual(MAX_POLLING_ATTEMPTS);
          }

          if (firstChangeIndex >= 0) {
            expect(state.status).toBe("changed");
            expect(state.attempt).toBe(firstChangeIndex + 1);
          } else if (outcomes.length >= MAX_POLLING_ATTEMPTS) {
            expect(state.status).toBe("exhausted");
            expect(state.attempt).toBe(MAX_POLLING_ATTEMPTS);
          } else {
            expect(state.status).toBe("polling");
            expect(state.attempt).toBe(outcomes.length);
          }
        }
      ),
      { numRuns: 200 }
    );
  });
});
