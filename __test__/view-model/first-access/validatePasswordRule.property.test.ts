import fc from "fast-check";
import { validatePasswordRule } from "@/source/view-model/first-access/validatePasswordRule";
import type { PasswordRuleId } from "@/source/model/entities/first-access/FirstAccessTypes";

function referencePasswordRule(password: string): {
  valid: boolean;
  failedRules: PasswordRuleId[];
} {
  const failed: PasswordRuleId[] = [];
  if (password.length < 6) failed.push("minLength");

  let hasDigit = false;
  let hasLower = false;
  let hasNonAlphaNum = false;
  for (let i = 0; i < password.length; i++) {
    const code = password.charCodeAt(i);
    const isDigit = code >= 48 && code <= 57;
    const isLower = code >= 97 && code <= 122;
    const isUpper = code >= 65 && code <= 90;
    if (isDigit) hasDigit = true;
    if (isLower) hasLower = true;
    if (!isDigit && !isLower && !isUpper) hasNonAlphaNum = true;
  }

  if (!hasDigit) failed.push("digit");
  if (!hasLower) failed.push("lowercase");
  if (!hasNonAlphaNum) failed.push("nonAlphanumeric");

  return { valid: failed.length === 0, failedRules: failed };
}

describe("validatePasswordRule (Property 3)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 3: Validação de senha do cliente concorda com a Regra_Senha de referência
  // Validates: Requirements 1.4, 1.11, 11.5
  it("matches the independent reference implementation for arbitrary strings", () => {
    const passwordArb = fc.oneof(
      fc.string({ minLength: 0, maxLength: 120 }),
      fc.string({ unit: "grapheme", minLength: 0, maxLength: 60 }),
      fc.constantFrom(
        "",
        "a1!",
        "abcdef",
        "abc123",
        "abc12!",
        "ABC12!",
        "Abc123!@#",
        "s3nh@!"
      )
    );

    fc.assert(
      fc.property(passwordArb, (password) => {
        const actual = validatePasswordRule(password);
        const expected = referencePasswordRule(password);

        expect(actual.valid).toBe(expected.valid);
        expect(actual.failedRules).toEqual(expected.failedRules);
      }),
      { numRuns: 200 }
    );
  });
});
