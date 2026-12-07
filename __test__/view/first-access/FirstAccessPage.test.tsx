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

let mockAuth: any = {
  token: null,
  isAuthenticated: false,
  isLoading: false,
  user: null,
  logout: jest.fn().mockResolvedValue(undefined),
  fetchUser: jest.fn().mockResolvedValue(true),
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuth,
}));

const mockCompleteFirstAccess = jest.fn();
const mockResendFirstAccess = jest.fn();
const mockResetPasswordAuthenticated = jest.fn();

jest.mock("@/source/infrastructure/first-access/FirstAccessRepositoryImpl", () => ({
  firstAccessRepository: {
    completeFirstAccess: (...args: any[]) => mockCompleteFirstAccess(...args),
    resendFirstAccess: (...args: any[]) => mockResendFirstAccess(...args),
    resetPasswordAuthenticated: (...args: any[]) =>
      mockResetPasswordAuthenticated(...args),
  },
}));

import PrimeiroAcessoPage from "@/app/primeiro-acesso/page";
import { INITIAL_LOGIN_EMAIL_KEY } from "@/source/view-model/login/initialLoginEmail";

describe("Pagina_Primeiro_Acesso (Task 8.4)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.sessionStorage.clear();
    mockSearchParams = new URLSearchParams("");
    mockAuth = {
      token: null,
      isAuthenticated: false,
      isLoading: false,
      user: null,
      logout: jest.fn().mockResolvedValue(undefined),
      fetchUser: jest.fn().mockResolvedValue(true),
    };
  });

  it("renders Skeleton (without Carregando...) while auth is loading", () => {
    mockAuth.isLoading = true;
    const { container } = render(<PrimeiroAcessoPage />);
    expect(container.textContent).not.toContain("Carregando...");
  });

  it("renders Modo_Link, cleans URL without unmounting, enforces 200ms debounce and single submission, and redirects to /login with Email_Inicial_Login", async () => {
    jest.useFakeTimers();
    mockSearchParams = new URLSearchParams(
      `token=${encodeURIComponent("tok-abc-123")}&email=${encodeURIComponent("novo@singular.com.br")}`
    );

    let resolveApi: (v: any) => void;
    mockCompleteFirstAccess.mockImplementation(
      () => new Promise((resolve) => { resolveApi = resolve; })
    );

    render(<PrimeiroAcessoPage />);

    // Limpa URL imediatamente sem desmontar
    expect(mockReplace).toHaveBeenCalledWith("/primeiro-acesso");

    const emailField = screen.getByLabelText("E-mail da conta") as HTMLInputElement;
    expect(emailField.value).toBe("novo@singular.com.br");
    expect(emailField.readOnly).toBe(true);

    // Texto de boas-vindas sem "senha padrão"
    expect(document.body.textContent).toContain("Singular System");
    expect(document.body.textContent?.toLowerCase()).not.toContain("senha padrão");

    const passInput = screen.getByLabelText("Nova senha");
    const confirmInput = screen.getByLabelText("Confirmar nova senha");
    const submitBtn = screen.getByRole("button", {
      name: /Definir senha e continuar/i,
    }) as HTMLButtonElement;

    expect(submitBtn.disabled).toBe(true);

    // Senha inválida + divergência exibida após debounce de 200ms
    fireEvent.change(passInput, { target: { value: "abc" } });
    fireEvent.change(confirmInput, { target: { value: "xyz" } });
    expect(screen.queryByText("As senhas não coincidem.")).toBeNull();

    act(() => {
      jest.advanceTimersByTime(220);
    });
    expect(screen.getByText("As senhas não coincidem.")).toBeTruthy();
    expect(submitBtn.disabled).toBe(true);

    // Senha válida e igual
    fireEvent.change(passInput, { target: { value: "abc12!" } });
    fireEvent.change(confirmInput, { target: { value: "abc12!" } });
    act(() => {
      jest.advanceTimersByTime(220);
    });
    expect(submitBtn.disabled).toBe(false);

    // Duplo submit só dispara 1 chamada
    const form = passInput.closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(mockCompleteFirstAccess).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveApi!({ status: 200, body: { success: true, message: "OK" } });
    });

    await waitFor(() => {
      expect(screen.getByText(/Senha cadastrada/i)).toBeTruthy();
    });
    expect(window.sessionStorage.getItem(INITIAL_LOGIN_EMAIL_KEY)).toBe(
      "novo@singular.com.br"
    );

    act(() => {
      jest.advanceTimersByTime(1600);
    });
    expect(mockPush).toHaveBeenCalledWith("/login");
    jest.useRealTimers();
  });

  it("handles AccountMismatchNotice: Sair e continuar preserves Link_Em_Memoria on success and keeps notice on failure", async () => {
    mockSearchParams = new URLSearchParams(
      "token=tok-xyz&email=nova.conta@singular.com.br"
    );
    mockAuth.isAuthenticated = true;
    mockAuth.user = {
      id: "u-old",
      email: "outra.conta@singular.com.br",
      mustChangePassword: false,
    };

    // 1) Falha no logout mantém aviso e oculta formulário
    mockAuth.logout.mockRejectedValueOnce(new Error("logout failed"));
    render(<PrimeiroAcessoPage />);

    expect(screen.getByText("outra.conta@singular.com.br")).toBeTruthy();
    expect(screen.getByText("nova.conta@singular.com.br")).toBeTruthy();
    expect(screen.queryByLabelText("Nova senha")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Sair e continuar/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Não foi possível encerrar a sessão atual/i)
      ).toBeTruthy();
    });
    expect(screen.queryByLabelText("Nova senha")).toBeNull();

    // 2) Sucesso no logout exibe o formulário preservando o e-mail em memória
    mockAuth.logout.mockResolvedValueOnce(undefined);
    fireEvent.click(screen.getByRole("button", { name: /Sair e continuar/i }));

    await waitFor(() => {
      expect(screen.getByLabelText("Nova senha")).toBeTruthy();
    });
    expect(
      (screen.getByLabelText("E-mail da conta") as HTMLInputElement).value
    ).toBe("nova.conta@singular.com.br");
  });

  it("shows expired session message without redirecting on 401 in Modo_Troca_Obrigatoria", async () => {
    mockSearchParams = new URLSearchParams("");
    mockAuth = {
      token: "expired-jwt",
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u1", email: "a@b.com", mustChangePassword: true },
      logout: jest.fn(),
      fetchUser: jest.fn(),
    };

    mockResetPasswordAuthenticated.mockResolvedValue({
      ok: false,
      status: 401,
      message: "Unauthorized",
    });

    render(<PrimeiroAcessoPage />);

    fireEvent.change(screen.getByLabelText("Nova senha"), {
      target: { value: "abc12!" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
      target: { value: "abc12!" },
    });
    fireEvent.submit(screen.getByLabelText("Nova senha").closest("form")!);

    await waitFor(() => {
      expect(screen.getByText(/Sessão expirada/i)).toBeTruthy();
    });
    expect(mockPush).not.toHaveBeenCalledWith("/login");
    expect(mockReplace).not.toHaveBeenCalledWith("/login");
  });

  it("shows incomplete link and absent link screens with resend form", () => {
    mockSearchParams = new URLSearchParams("token=only-token");
    const r1 = render(<PrimeiroAcessoPage />);
    expect(screen.getByText(/Link de primeiro acesso incompleto/i)).toBeTruthy();
    expect(screen.getByLabelText("E-mail da sua compra")).toBeTruthy();
    r1.unmount();

    mockSearchParams = new URLSearchParams("");
    render(<PrimeiroAcessoPage />);
    expect(screen.getByText(/Link de primeiro acesso ausente/i)).toBeTruthy();
    expect(screen.getByLabelText("E-mail da sua compra")).toBeTruthy();
  });
});
