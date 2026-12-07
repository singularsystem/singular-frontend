import fc from "fast-check";
import { passwordsMatch } from "@/source/view-model/first-access/passwordsMatch";

describe("passwordsMatch (Property 4)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 4: Confirmação de senha reflete igualdade estrita
  // Validates: Requirements 1.5
  it("returns true if and only if both strings are strictly equal", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 64 }),
        fc.string({ minLength: 0, maxLength: 64 }),
        (a, b) => {
          expect(passwordsMatch(a, b)).toBe(a === b);
          expect(passwordsMatch(a, a)).toBe(true);
        }
      ),
      { numRuns: 150 }
    );
  });
});
