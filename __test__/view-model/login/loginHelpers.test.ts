import { validateNextSafe } from "@/source/view-model/login/validateNextSafe";
import {
  INITIAL_LOGIN_EMAIL_KEY,
  readAndClearInitialLoginEmail,
  saveInitialLoginEmail,
} from "@/source/view-model/login/initialLoginEmail";

describe("Login helpers unit tests (Task 10.4)", () => {
  describe("validateNextSafe", () => {
    it("accepts valid relative paths", () => {
      expect(validateNextSafe("/checkout/retorno")).toBe("/checkout/retorno");
      expect(validateNextSafe("%2Fcheckout%2Fretorno")).toBe(
        "/checkout/retorno"
      );
      expect(validateNextSafe("/alunos/42?view=pei")).toBe(
        "/alunos/42?view=pei"
      );
    });

    it.each([
      ["//host", "//host"],
      ["https://host", "https://host"],
      ["javascript:alert(1)", "javascript:alert(1)"],
      ["backslash", "\\evil"],
      ["slash-backslash", "/\\host"],
      ["control chars", "/dashboard\r\nSet-Cookie:a=1"],
      ["leading space", " /dashboard"],
      ["empty string", ""],
      ["exceeds 512 chars", "/" + "x".repeat(512)],
      ["/login prefix", "/login?foo=bar"],
    ])("rejects %s", (_label, input) => {
      expect(validateNextSafe(input)).toBeNull();
    });
  });

  describe("Email_Inicial_Login", () => {
    beforeEach(() => {
      window.sessionStorage.clear();
    });

    it("reads and deletes valid initial email", () => {
      saveInitialLoginEmail("  prof@singularsystem.com.br  ");
      expect(readAndClearInitialLoginEmail()).toBe(
        "prof@singularsystem.com.br"
      );
      expect(readAndClearInitialLoginEmail()).toBeNull();
      expect(window.sessionStorage.getItem(INITIAL_LOGIN_EMAIL_KEY)).toBeNull();
    });

    it("ignores and deletes invalid stored email", () => {
      window.sessionStorage.setItem(INITIAL_LOGIN_EMAIL_KEY, "nao-eh-email");
      expect(readAndClearInitialLoginEmail()).toBeNull();
      expect(window.sessionStorage.getItem(INITIAL_LOGIN_EMAIL_KEY)).toBeNull();
    });
  });
});
