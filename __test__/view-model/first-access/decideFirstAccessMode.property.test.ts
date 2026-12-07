import fc from "fast-check";
import { decideFirstAccessMode } from "@/source/view-model/first-access/decideFirstAccessMode";

describe("decideFirstAccessMode (Property 2)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 2: Decisão de modo da Pagina_Primeiro_Acesso é uma função total das quatro entradas
  // Validates: Requirements 1.12, 1.14, 1.15, 3.7
  it("maps every combination of the 4 boolean inputs to the exact expected mode", () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        (hasCompleteLink, isLoading, isAuthenticated, mustChangePassword) => {
          const mode = decideFirstAccessMode({
            hasCompleteLink,
            isLoading,
            isAuthenticated,
            mustChangePassword,
          });

          if (isLoading) {
            expect(mode).toBe("loading-auth");
          } else if (hasCompleteLink) {
            expect(mode).toBe("link");
          } else if (isAuthenticated && mustChangePassword) {
            expect(mode).toBe("forced-change");
          } else if (isAuthenticated && !mustChangePassword) {
            expect(mode).toBe("redirect-dashboard");
          } else {
            expect(mode).toBe("invalid");
          }
        }
      ),
      { numRuns: 120 }
    );
  });
});
