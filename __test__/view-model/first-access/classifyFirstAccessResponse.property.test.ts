import fc from "fast-check";
import { classifyFirstAccessResponse } from "@/source/view-model/first-access/classifyFirstAccessResponse";

describe("classifyFirstAccessResponse (Property 5)", () => {
  // Feature: modulo-4-frontend-checkout-primeiro-acesso, Property 5: Classificação de respostas da API de definição/redefinição de senha é determinística
  // Validates: Requirements 1.8, 1.9, 1.10, 4.15, 9.11
  it("deterministically classifies every simulated HTTP/network response into one of the four UI states", () => {
    const statusArb = fc.oneof(
      fc.constant(undefined),
      fc.constant(200),
      fc.constant(400),
      fc.constant(401),
      fc.constant(422),
      fc.integer({ min: 500, max: 599 })
    );

    fc.assert(
      fc.property(
        statusArb,
        fc.boolean(),
        fc.boolean(),
        fc.option(fc.boolean(), { nil: undefined }),
        fc.option(fc.string({ minLength: 0, maxLength: 80 }), { nil: undefined }),
        (status, networkError, timeout, expiredOrInvalidToken, message) => {
          const result = classifyFirstAccessResponse({
            status,
            networkError,
            timeout,
            body:
              message !== undefined || expiredOrInvalidToken !== undefined
                ? {
                    success: status === 200,
                    message: message ?? "",
                    data:
                      expiredOrInvalidToken !== undefined
                        ? { expiredOrInvalidToken, canResend: true }
                        : undefined,
                  }
                : null,
          });

          if (networkError || timeout || (status !== undefined && status >= 500)) {
            expect(result.state).toBe("network-error");
          } else if (status === 200) {
            expect(result.state).toBe("success");
          } else if (expiredOrInvalidToken === true) {
            expect(result.state).toBe("token-invalid");
          } else {
            expect(result.state).toBe("password-error");
          }

          expect(result.message.trim().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 150 }
    );
  });
});
