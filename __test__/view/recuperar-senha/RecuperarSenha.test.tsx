import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams("");

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => mockSearchParams,
}));

jest.mock("@/components/brand/brand-logo", () => ({
  BrandLogo: () => <div data-testid="brand-logo">Singular</div>,
}));

const mockForgotPassword = jest.fn();
const mockResetPasswordWithToken = jest.fn();

jest.mock("@/source/infrastructure/first-access/FirstAccessRepositoryImpl", () => ({
  firstAccessRepository: {
    forgotPassword: (...args: any[]) => mockForgotPassword(...args),
    resetPasswordWithToken: (...args: any[]) =>
      mockResetPasswordWithToken(...args),
  },
}));

import RecuperarSenhaPage from "@/app/recuperar-senha/page";
import RedefinirSenhaPage from "@/app/recuperar-senha/redefinir/page";
import { INITIAL_LOGIN_EMAIL_KEY } from "@/source/view-model/login/initialLoginEmail";

describe("Telas de recuperação de senha (Task 11.3)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
    mockSearchParams = new URLSearchParams("");
  });

  describe("app/recuperar-senha/page.tsx", () => {
    it("displays neutral success message on 200 without setTimeout", async () => {
      mockForgotPassword.mockResolvedValue({
        outcome: "success",
        message:
          "Se existir uma conta ativa para este e-mail, enviaremos um link para redefinir sua senha.",
      });

      render(<RecuperarSenhaPage />);
      const input = screen.getByLabelText("E-mail") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "prof@singular.com.br" } });
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => {
        expect(
          screen.getByText(/Se existir uma conta ativa para este e-mail/i)
        ).toBeTruthy();
      });
      expect(mockForgotPassword).toHaveBeenCalledWith({
        email: "prof@singular.com.br",
      });
    });

    it("keeps email populated and re-enables button on 429 and network errors", async () => {
      mockForgotPassword.mockResolvedValueOnce({
        outcome: "rate-limited",
        retryAfterSeconds: 180,
        message: "Muitas solicitações para este e-mail. Aguarde 3 minutos.",
      });

      render(<RecuperarSenhaPage />);
      const input = screen.getByLabelText("E-mail") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "limitado@singular.com" } });
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => {
        expect(screen.getByText(/Aguarde 3 minutos/i)).toBeTruthy();
      });
      expect(input.value).toBe("limitado@singular.com");
      const btn = screen.getByRole("button", {
        name: /Enviar link de redefinição/i,
      }) as HTMLButtonElement;
      expect(btn.disabled).toBe(false);

      mockForgotPassword.mockResolvedValueOnce({
        outcome: "error",
        message: "Não foi possível concluir o pedido agora.",
      });
      fireEvent.submit(input.closest("form")!);
      await waitFor(() => {
        expect(
          screen.getByText(/Não foi possível concluir o pedido agora/i)
        ).toBeTruthy();
      });
      expect(input.value).toBe("limitado@singular.com");
    });
  });

  describe("app/recuperar-senha/redefinir/page.tsx", () => {
    it("cleans URL, never logs or stores token, saves Email_Inicial_Login on success, and does not redirect to /dashboard even with active session", async () => {
      jest.useFakeTimers();
      const secretToken = "RESET_SECRET_TOK_999";
      const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      mockSearchParams = new URLSearchParams(
        `token=${encodeURIComponent(secretToken)}&email=${encodeURIComponent("prof@singular.com.br")}`
      );
      // Simula sessão ativa no localStorage (Req 9.21)
      window.localStorage.setItem("authToken", "active-jwt-token");

      mockResetPasswordWithToken.mockResolvedValue({
        status: 200,
        body: { success: true, message: "Senha alterada" },
      });

      render(<RedefinirSenhaPage />);

      // URL limpa via router.replace
      expect(mockReplace).toHaveBeenCalledWith("/recuperar-senha/redefinir");
      // Nunca redireciona para /dashboard mesmo com sessão ativa
      expect(mockReplace).not.toHaveBeenCalledWith("/dashboard");
      expect(mockPush).not.toHaveBeenCalledWith("/dashboard");

      const passInput = screen.getByLabelText("Nova senha");
      const confirmInput = screen.getByLabelText("Confirmar nova senha");
      fireEvent.change(passInput, { target: { value: "senha1!" } });
      fireEvent.change(confirmInput, { target: { value: "senha1!" } });

      act(() => {
        jest.advanceTimersByTime(250);
      });

      await act(async () => {
        fireEvent.submit(passInput.closest("form")!);
      });

      await waitFor(() => {
        expect(screen.getByText(/Senha alterada com sucesso/i)).toBeTruthy();
      });

      expect(window.sessionStorage.getItem(INITIAL_LOGIN_EMAIL_KEY)).toBe(
        "prof@singular.com.br"
      );

      // Token nunca em console nem storage
      const allLogs = [
        ...logSpy.mock.calls,
        ...errSpy.mock.calls,
        ...warnSpy.mock.calls,
      ]
        .flat()
        .join(" ");
      expect(allLogs).not.toContain(secretToken);
      expect(JSON.stringify(window.localStorage)).not.toContain(secretToken);
      expect(JSON.stringify(window.sessionStorage)).not.toContain(secretToken);

      act(() => {
        jest.advanceTimersByTime(1600);
      });
      expect(mockPush).toHaveBeenCalledWith("/login");

      logSpy.mockRestore();
      errSpy.mockRestore();
      warnSpy.mockRestore();
      jest.useRealTimers();
    });

    it("handles invalid token, password error, incomplete link, and absent link", async () => {
      // 1) Token inválido
      mockSearchParams = new URLSearchParams("token=expired&email=a@b.com");
      mockResetPasswordWithToken.mockResolvedValueOnce({
        status: 400,
        body: {
          success: false,
          message: "Token expirado",
          data: { expiredOrInvalidToken: true, canResend: true },
        },
      });

      const { unmount } = render(<RedefinirSenhaPage />);
      fireEvent.change(screen.getByLabelText("Nova senha"), {
        target: { value: "abc12!" },
      });
      fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
        target: { value: "abc12!" },
      });
      fireEvent.submit(screen.getByLabelText("Nova senha").closest("form")!);

      await waitFor(() => {
        expect(screen.getByText(/Link inválido ou expirado/i)).toBeTruthy();
      });
      unmount();

      // 2) Erro de senha do Identity
      mockSearchParams = new URLSearchParams("token=valid&email=a@b.com");
      mockResetPasswordWithToken.mockResolvedValueOnce({
        status: 400,
        body: {
          success: false,
          message: "Senha rejeitada pela política",
          data: { expiredOrInvalidToken: false },
        },
      });
      const r2 = render(<RedefinirSenhaPage />);
      fireEvent.change(screen.getByLabelText("Nova senha"), {
        target: { value: "abc12!" },
      });
      fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
        target: { value: "abc12!" },
      });
      fireEvent.submit(screen.getByLabelText("Nova senha").closest("form")!);

      await waitFor(() => {
        expect(
          screen.getByText(/Senha rejeitada pela política/i)
        ).toBeTruthy();
      });
      r2.unmount();

      // 3) Link incompleto
      mockSearchParams = new URLSearchParams("token=only-token");
      const r3 = render(<RedefinirSenhaPage />);
      expect(screen.getByText(/Link incompleto/i)).toBeTruthy();
      r3.unmount();

      // 4) Link ausente
      mockSearchParams = new URLSearchParams("");
      render(<RedefinirSenhaPage />);
      expect(screen.getByText(/Link ausente/i)).toBeTruthy();
    });
  });
});
