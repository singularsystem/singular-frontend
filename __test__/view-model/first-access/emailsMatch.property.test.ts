import fc from "fast-check";
import { emailsMatch } from "@/source/view-model/first-access/emailsMatch";

describe("emailsMatch (Property 6)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 6: Comparação de e-mail da conta divergente ignora caixa e espaços nas extremidades
  // Validates: Requirements 3.3, 3.6
  it("returns true iff normalized emails (trimmed, lowercased, non-empty) are identical", () => {
    const padArb = fc.constantFrom("", " ", "  ", "\t");
    const emailArb = fc
      .tuple(
        padArb,
        fc.emailAddress(),
        padArb,
        fc.boolean()
      )
      .map(([l, e, r, upper]) => `${l}${upper ? e.toUpperCase() : e.toLowerCase()}${r}`);

    fc.assert(
      fc.property(emailArb, emailArb, (a, b) => {
        const normA = a.trim().toLowerCase();
        const normB = b.trim().toLowerCase();
        const expected = normA.length > 0 && normB.length > 0 && normA === normB;

        expect(emailsMatch(a, b)).toBe(expected);
        expect(emailsMatch(a, `  ${a.trim().toUpperCase()}  `)).toBe(true);
      }),
      { numRuns: 150 }
    );
  });
});
