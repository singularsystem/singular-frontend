import { parseFirstAccessLinkParams } from "@/source/view-model/first-access/parseFirstAccessLinkParams";
import { classifyFirstAccessResponse } from "@/source/view-model/first-access/classifyFirstAccessResponse";
import { FirstAccessRepositoryImpl } from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";

describe("First access URL params, response classifier & repository (Task 7.8)", () => {
  describe("parseFirstAccessLinkParams", () => {
    it("parses complete link with URL-encoded special characters", () => {
      const token = "CfDJ8+abc/def=123==";
      const email = "prof.aee+teste@singular.com.br";
      const params = new URLSearchParams(
        `token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
      );
      expect(parseFirstAccessLinkParams(params)).toEqual({
        status: "complete",
        token,
        email,
      });
    });

    it("returns absent when both parameters are missing or empty", () => {
      expect(parseFirstAccessLinkParams(new URLSearchParams(""))).toEqual({
        status: "absent",
        absent: true,
      });
      expect(
        parseFirstAccessLinkParams(new URLSearchParams("token=&email=   "))
      ).toEqual({
        status: "absent",
        absent: true,
      });
    });

    it("returns incomplete when only token or only email is present", () => {
      expect(
        parseFirstAccessLinkParams(new URLSearchParams("token=abc123"))
      ).toEqual({ status: "incomplete", incomplete: true });
      expect(
        parseFirstAccessLinkParams(
          new URLSearchParams("email=prof@exemplo.com")
        )
      ).toEqual({ status: "incomplete", incomplete: true });
    });
  });

  describe("classifyFirstAccessResponse", () => {
    it("classifies 200 as success", () => {
      const r = classifyFirstAccessResponse({
        status: 200,
        body: { success: true, message: "Senha definida" },
      });
      expect(r.state).toBe("success");
    });

    it("classifies expiredOrInvalidToken=true as token-invalid", () => {
      const r = classifyFirstAccessResponse({
        status: 400,
        body: {
          success: false,
          message: "Token expirado",
          data: { expiredOrInvalidToken: true, canResend: true },
        },
      });
      expect(r.state).toBe("token-invalid");
      expect(r.canResend).toBe(true);
    });

    it("classifies 400 without expiredOrInvalidToken as password-error", () => {
      const r = classifyFirstAccessResponse({
        status: 400,
        body: {
          success: false,
          message: "A senha deve conter um dígito.",
          data: { expiredOrInvalidToken: false },
        },
      });
      expect(r.state).toBe("password-error");
      expect(r.message).toContain("dígito");
    });

    it("classifies network error, timeout, and 5xx as network-error", () => {
      expect(
        classifyFirstAccessResponse({ networkError: true }).state
      ).toBe("network-error");
      expect(classifyFirstAccessResponse({ timeout: true }).state).toBe(
        "network-error"
      );
      expect(classifyFirstAccessResponse({ status: 503 }).state).toBe(
        "network-error"
      );
    });
  });

  describe("FirstAccessRepositoryImpl", () => {
    it("parses Retry-After on HTTP 429 and computes rounded-up minutes", async () => {
      const mockFetch = jest.fn().mockResolvedValue({
        status: 429,
        headers: { get: (k: string) => (k === "Retry-After" ? "125" : null) },
        json: async () => ({}),
      } as unknown as Response);

      const repo = new FirstAccessRepositoryImpl(mockFetch);
      const res = await repo.resendFirstAccess({ email: "a@b.com" });

      expect(res.outcome).toBe("rate-limited");
      expect(res.retryAfterSeconds).toBe(125);
      expect(res.message).toContain("3 minutos");
    });

    it("never logs token to console on success or error", async () => {
      const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      const mockFetch = jest.fn().mockRejectedValue(new Error("network down"));
      const repo = new FirstAccessRepositoryImpl(mockFetch);
      const secretToken = "SUPER_SECRET_TOKEN_XYZ_987";

      await repo.completeFirstAccess({
        email: "user@exemplo.com",
        token: secretToken,
        newPassword: "Password1!",
      });

      const allCalls = [
        ...logSpy.mock.calls,
        ...errSpy.mock.calls,
        ...warnSpy.mock.calls,
      ].flat();
      expect(allCalls.join(" ")).not.toContain(secretToken);

      logSpy.mockRestore();
      errSpy.mockRestore();
      warnSpy.mockRestore();
    });
  });
});
