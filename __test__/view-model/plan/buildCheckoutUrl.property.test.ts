import fc from "fast-check";
import {
  buildCheckoutUrl,
  validateCheckoutUrl,
} from "@/source/view-model/plan/buildCheckoutUrl";

describe("buildCheckoutUrl (Property 13)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 13: Seletor_Checkout produz URL e produto-alvo determinísticos para toda combinação de plano, motivo e variáveis
  // Validates: Requirements 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.10, 5.12, 5.13, 5.14, 6.2, 6.3, 6.4, 6.5
  it("selects target product, validates URLs, preserves params/order, sets single email and strips cpf/phone without throwing", () => {
    const planArb = fc.constantFrom(
      "Standard",
      "Golden",
      "Empresa",
      "Unknown",
      ""
    );
    const reasonArb = fc.constantFrom(
      "quota",
      "feature",
      "userLimit",
      "regularize-pastdue",
      "regularize-suspended",
      "unknown",
      null
    );
    const statusArb = fc.constantFrom(
      "Active",
      "PastDue",
      "Suspended",
      "Cancelled",
      null
    );
    const urlCandidateArb = fc.oneof(
      fc.constant(""),
      fc.constant("   "),
      fc.constant("http://payfast.greenn.com.br/inseguro"),
      fc.constant("javascript:alert(1)"),
      fc.constant("not-a-url"),
      fc.constant("https://payfast.greenn.com.br/" + "x".repeat(2050)),
      fc.constant("https://payfast.greenn.com.br/abc?src=app&cpf=123&utm_source=web&phone=999&email=old@x.com"),
      fc.constant("https://payfast.greenn.com.br/prod?a=1&b=2"),
      fc.constant("  HTTPS://payfast.greenn.com.br/upper?utm_medium=cta  ")
    );
    const emailArb = fc.oneof(
      fc.constant(undefined),
      fc.constant(null),
      fc.constant(""),
      fc.constant("   "),
      fc.emailAddress()
    );

    fc.assert(
      fc.property(
        planArb,
        reasonArb,
        statusArb,
        urlCandidateArb,
        urlCandidateArb,
        urlCandidateArb,
        urlCandidateArb,
        urlCandidateArb,
        emailArb,
        (
          planoAtual,
          motivoBloqueio,
          estadoAssinatura,
          standard,
          golden,
          empresa,
          billing,
          fallback,
          emailConta
        ) => {
          const result = buildCheckoutUrl({
            planoAtual,
            motivoBloqueio,
            estadoAssinatura,
            variaveis: { standard, golden, empresa, billing, fallback },
            emailConta,
          });

          const isPastDue =
            estadoAssinatura === "PastDue" ||
            motivoBloqueio === "regularize-pastdue";
          const isSuspended =
            estadoAssinatura === "Suspended" ||
            motivoBloqueio === "regularize-suspended";
          const isRegularize = isPastDue || isSuspended;

          // Verifica produto-alvo conforme tabela do Req 5 critério 4 ou regularização
          if (isRegularize) {
            const expectedTarget =
              planoAtual === "Standard" ||
              planoAtual === "Golden" ||
              planoAtual === "Empresa"
                ? planoAtual
                : "none";
            expect(result.targetProduct).toBe(expectedTarget);
            expect(result.isRegularize).toBe(true);
          } else if (planoAtual === "Standard" && motivoBloqueio === "quota") {
            expect(result.targetProduct).toBe("Golden");
          } else if (
            (planoAtual === "Standard" || planoAtual === "Golden") &&
            (motivoBloqueio === "feature" || motivoBloqueio === "userLimit")
          ) {
            expect(result.targetProduct).toBe("Empresa");
          } else {
            expect(result.targetProduct).toBe("none");
          }

          // Verifica validação da URL e query params
          if (result.url !== null) {
            const parsed = new URL(result.url);
            expect(parsed.protocol).toBe("https:");

            const keysLower = Array.from(parsed.searchParams.keys()).map((k) =>
              k.toLowerCase()
            );
            expect(keysLower).not.toContain("cpf");
            expect(keysLower).not.toContain("phone");

            const trimmedEmail =
              typeof emailConta === "string" ? emailConta.trim() : "";
            if (trimmedEmail.length > 0) {
              expect(parsed.searchParams.getAll("email")).toEqual([
                trimmedEmail,
              ]);
            } else {
              expect(keysLower).not.toContain("email");
            }
          } else if (result.targetProduct !== "none" && !isRegularize) {
            // Se retornou null para um produto conhecido, tanto a específica quanto fallback devem ser inválidas
            const specificRaw =
              result.targetProduct === "Standard"
                ? standard
                : result.targetProduct === "Golden"
                  ? golden
                  : empresa;
            expect(validateCheckoutUrl(specificRaw)).toBeNull();
            expect(validateCheckoutUrl(fallback)).toBeNull();
          }
        }
      ),
      { numRuns: 200 }
    );
  });
});
