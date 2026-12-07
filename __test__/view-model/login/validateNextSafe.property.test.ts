import fc from "fast-check";
import {
  validateNextSafe,
  NEXT_SAFE_MAX_LENGTH,
} from "@/source/view-model/login/validateNextSafe";

describe("validateNextSafe (Property 17)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 17: Next_Seguro aceita exatamente os caminhos relativos seguros
  // Validates: Requirements 14.1, 14.2, 14.3
  it("accepts iff decoded value is a safe relative path starting with a single /", () => {
    const adversarialArb = fc.oneof(
      fc.string({ minLength: 0, maxLength: 600 }),
      fc.constantFrom(
        "",
        "/",
        "/dashboard",
        "/checkout/retorno",
        "/alunos/123?tab=pei",
        "//evil.com",
        "%2F%2Fevil.com",
        "https://evil.com",
        "http://evil.com/path",
        "javascript:alert(1)",
        "data:text/html,hi",
        "\\evil.com",
        "/\\evil.com",
        "/%5Cevil.com",
        " /dashboard",
        "%20/dashboard",
        "/dash\nboard",
        "/dash\r\nboard",
        "/dash\x00board",
        "/login",
        "/login?next=/dashboard",
        "/LOGIN/extra",
        "/" + "a".repeat(512),
        "/" + "a".repeat(511)
      ),
      fc
        .array(
          fc.constantFrom("a", "b", "1", "-", "_", "/", "?", "=", "&"),
          { minLength: 1, maxLength: 80 }
        )
        .map((chars) => "/" + chars.join(""))
    );

    fc.assert(
      fc.property(adversarialArb, (raw) => {
        const result = validateNextSafe(raw);

        let expectedValid = false;
        let expectedDecoded = "";

        if (typeof raw === "string" && raw.length > 0 && !/^\s/.test(raw)) {
          try {
            const decoded = decodeURIComponent(raw);
            if (
              decoded.length > 0 &&
              decoded.length <= NEXT_SAFE_MAX_LENGTH &&
              !/^\s/.test(decoded) &&
              decoded.startsWith("/") &&
              !decoded.startsWith("//") &&
              !decoded.includes("\\") &&
              !/[\u0000-\u001F\u007F]/.test(decoded) &&
              !/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded) &&
              !decoded.toLowerCase().startsWith("/login")
            ) {
              expectedValid = true;
              expectedDecoded = decoded;
            }
          } catch {
            expectedValid = false;
          }
        }

        if (expectedValid) {
          expect(result).toBe(expectedDecoded);
          expect(result!.startsWith("/")).toBe(true);
          expect(result!.startsWith("//")).toBe(false);
          expect(result!.includes("\\")).toBe(false);
        } else {
          expect(result).toBeNull();
        }
      }),
      { numRuns: 200 }
    );
  });
});
