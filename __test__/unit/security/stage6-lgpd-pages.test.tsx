import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import PrivacidadePage from "@/app/privacidade/page";
import CookiesPage from "@/app/cookies/page";
import TermoPage from "@/app/termo/page";

const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockRouter = { push: mockPush, replace: mockReplace };

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: null,
    token: null,
    isLoading: false,
    logout: jest.fn(),
  }),
}));

jest.mock("@/hooks/term", () => ({
  fetchActiveTerm: jest.fn().mockResolvedValue({
    id: "term-1",
    key: "AEE_TERMO_RESPONSABILIDADE",
    title: "Termo de Responsabilidade",
    version: "1",
    content: "Conteúdo público do termo.",
    contentFormat: "markdown",
    publishedAt: "2026-12-01T00:00:00Z",
  }),
  fetchActiveTermStatus: jest.fn(),
  acceptActiveTerm: jest.fn(),
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
}));

jest.mock("react-markdown", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock("remark-gfm", () => ({
  __esModule: true,
  default: () => null,
}));

describe("Etapa 6 — Páginas Públicas LGPD", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  it("renderiza /privacidade com DPO e referência à LGPD", () => {
    render(<PrivacidadePage />);
    expect(
      screen.getByText(/Política de Privacidade e Proteção de Dados/i),
    ).toBeTruthy();
    expect(
      screen.getAllByText(/privacidade@singularsystem\.com\.br/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/art\. 20/i).length).toBeGreaterThanOrEqual(1);
  });

  it("renderiza /cookies listando singular_auth HttpOnly e ausência de trackers", () => {
    render(<CookiesPage />);
    expect(
      screen.getByText(/Política de Cookies e Armazenamento Local/i),
    ).toBeTruthy();
    expect(screen.getByText(/singular_auth/i)).toBeTruthy();
    expect(
      screen.getByText(/não carrega pixels de publicidade/i),
    ).toBeTruthy();
  });

  it("permite leitura anônima em /termo sem redirecionar para /login", async () => {
    const view = render(<TermoPage />);
    await waitFor(() => {
      expect(view.getByText(/Entrar para aceitar/i)).toBeTruthy();
    });
    expect(mockPush).not.toHaveBeenCalledWith("/login");
    expect(view.queryByText(/Aceitar e continuar/i)).toBeNull();
    expect(view.getByText(/Termo de Responsabilidade/i)).toBeTruthy();
  });
});
