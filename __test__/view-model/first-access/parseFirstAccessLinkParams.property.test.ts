import fc from "fast-check";
import { parseFirstAccessLinkParams } from "@/source/view-model/first-access/parseFirstAccessLinkParams";

describe("parseFirstAccessLinkParams (Property 1)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 1: Classificação do link de primeiro acesso é total e determinística
  // Validates: Requirements 1.1, 1.2, 1.13, 2.3, 2.6
  it("classifies every token/email combination deterministically, never throws, and round-trips encoded values", () => {
    const nonBlankArb = fc
      .string({ minLength: 1, maxLength: 80 })
      .filter((s) => s.trim().length > 0);
    const blankOrMissingArb = fc.oneof(
      fc.constant(undefined),
      fc.constant(""),
      fc.constant("   "),
      fc.constant("\t\n")
    );
    const paramArb = fc.oneof(nonBlankArb, blankOrMissingArb);

    fc.assert(
      fc.property(paramArb, paramArb, (rawToken, rawEmail) => {
        const parts: string[] = [];
        if (rawToken !== undefined) {
          parts.push(`token=${encodeURIComponent(rawToken)}`);
        }
        if (rawEmail !== undefined) {
          parts.push(`email=${encodeURIComponent(rawEmail)}`);
        }

        const qs = parts.join("&");
        const params = new URLSearchParams(qs);
        const result = parseFirstAccessLinkParams(params);
        const resultFromString = parseFirstAccessLinkParams(qs);

        expect(resultFromString).toEqual(result);

        const hasToken =
          typeof rawToken === "string" && rawToken.trim().length > 0;
        const hasEmail =
          typeof rawEmail === "string" && rawEmail.trim().length > 0;

        if (hasToken && hasEmail) {
          expect(result.status).toBe("complete");
          if (result.status === "complete") {
            expect(result.token).toBe(rawToken);
            expect(result.email).toBe(rawEmail);
          }
        } else if (hasToken || hasEmail) {
          expect(result).toEqual({ status: "incomplete", incomplete: true });
        } else {
          expect(result).toEqual({ status: "absent", absent: true });
        }
      }),
      { numRuns: 150 }
    );
  });
});
