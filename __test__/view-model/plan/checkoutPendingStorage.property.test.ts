import fc from "fast-check";
import {
  CHECKOUT_PENDING_STORAGE_KEY,
  CHECKOUT_PENDING_TTL_MS,
  readCheckoutPending,
  saveCheckoutPending,
} from "@/source/view-model/plan/checkoutPendingStorage";

describe("checkoutPendingStorage (Property 14)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 14: Registro_Checkout_Pendente faz round-trip e expira corretamente
  // Validates: Requirements 6.7, 7.1, 7.10, 7.13, 7.16
  it("round-trips exact 3 fields within 2h TTL and deletes expired or malformed records", () => {
    const planArb = fc.constantFrom("Standard", "Golden", "Empresa", "Publico");
    const statusArb = fc.constantFrom(
      "Active",
      "PastDue",
      "Suspended",
      "Cancelled"
    );
    const startTsArb = fc.integer({
      min: 1_700_000_000_000,
      max: 1_900_000_000_000,
    });
    const elapsedArb = fc.integer({ min: 0, max: CHECKOUT_PENDING_TTL_MS * 2 });

    fc.assert(
      fc.property(
        planArb,
        statusArb,
        startTsArb,
        elapsedArb,
        (planType, planStatus, startedAt, elapsedMs) => {
          window.localStorage.clear();

          saveCheckoutPending({ planType, planStatus, startedAt });
          const rawStored = window.localStorage.getItem(
            CHECKOUT_PENDING_STORAGE_KEY
          );
          expect(rawStored).not.toBeNull();

          const parsedStored = JSON.parse(rawStored!);
          expect(Object.keys(parsedStored).sort()).toEqual([
            "planStatus",
            "planType",
            "startedAt",
          ]);

          const readNow = startedAt + elapsedMs;
          const readResult = readCheckoutPending(readNow);

          if (elapsedMs > CHECKOUT_PENDING_TTL_MS) {
            expect(readResult).toBeNull();
            expect(
              window.localStorage.getItem(CHECKOUT_PENDING_STORAGE_KEY)
            ).toBeNull();
          } else {
            expect(readResult).toEqual({ planType, planStatus, startedAt });
          }

          // Registro malformado (campo extra) é descartado e apagado
          window.localStorage.setItem(
            CHECKOUT_PENDING_STORAGE_KEY,
            JSON.stringify({
              planType,
              planStatus,
              startedAt,
              email: "pii@nao-permitido.com",
            })
          );
          expect(readCheckoutPending(startedAt)).toBeNull();
          expect(
            window.localStorage.getItem(CHECKOUT_PENDING_STORAGE_KEY)
          ).toBeNull();
        }
      ),
      { numRuns: 150 }
    );
  });
});
