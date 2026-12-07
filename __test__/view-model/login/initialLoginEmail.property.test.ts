import fc from "fast-check";
import {
  INITIAL_LOGIN_EMAIL_KEY,
  isValidEmailFormat,
  readAndClearInitialLoginEmail,
  saveInitialLoginEmail,
} from "@/source/view-model/login/initialLoginEmail";

describe("initialLoginEmail (Property 18)", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 18: Email_Inicial_Login faz round-trip e é sempre consumido
  // Validates: Requirements 1.7, 9.19, 14.6, 14.7
  it("round-trips valid emails, rejects invalid values, and always clears storage on read", () => {
    const emailCandidateArb = fc.oneof(
      fc.emailAddress(),
      fc.string({ minLength: 0, maxLength: 300 }),
      fc.constantFrom(
        "",
        "invalido",
        "sem-dominio@",
        "@sem-local.com",
        "com espaco@exemplo.com",
        `${"a".repeat(250)}@b.com`
      )
    );

    fc.assert(
      fc.property(emailCandidateArb, (candidate) => {
        window.sessionStorage.clear();

        // Grava diretamente para cobrir tanto valores salvos via helper quanto corrompidos
        window.sessionStorage.setItem(INITIAL_LOGIN_EMAIL_KEY, candidate);
        const firstRead = readAndClearInitialLoginEmail();
        const secondRead = readAndClearInitialLoginEmail();

        expect(secondRead).toBeNull();
        expect(
          window.sessionStorage.getItem(INITIAL_LOGIN_EMAIL_KEY)
        ).toBeNull();

        if (isValidEmailFormat(candidate)) {
          expect(firstRead).toBe(candidate.trim());

          saveInitialLoginEmail(candidate);
          expect(readAndClearInitialLoginEmail()).toBe(candidate.trim());
          expect(readAndClearInitialLoginEmail()).toBeNull();
        } else {
          expect(firstRead).toBeNull();
        }
      }),
      { numRuns: 150 }
    );
  });
});
