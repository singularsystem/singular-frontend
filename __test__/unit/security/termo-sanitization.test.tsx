import React from "react";
import { render, waitFor } from "@testing-library/react";
import TermoPage from "@/app/termo/page";

const mockAuth = {
  user: {
    id: "user-xss-1",
    fullName: 'Maria <img src="x" onerror="alert(1)" /> Silva',
    roles: ["Teacher"],
  },
  token: "jwt-termo-teste",
  logout: jest.fn(),
  isLoading: false,
};

const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  refresh: jest.fn(),
};

jest.mock("react-markdown", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

jest.mock("remark-gfm", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuth,
}));

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
}));

jest.mock("@/hooks/term", () => ({
  fetchActiveTermStatus: jest.fn().mockResolvedValue({ hasAccepted: false }),
  fetchActiveTerm: jest.fn().mockResolvedValue({
    id: "term-1",
    key: "AEE_TERMO_RESPONSABILIDADE",
    version: "1",
    title: "Termo de Responsabilidade",
    content:
      "<p>Olá, <strong>{{NOME_COMPLETO}}</strong>.</p><script>window.__xss=1</script>",
    contentFormat: "html",
    publishedAt: "2026-01-01T00:00:00Z",
    contentHash: "hash",
  }),
  acceptActiveTerm: jest.fn(),
}));

describe("Fase 3 — Sanitização XSS em TermoPage", () => {
  it("remove tags <script> e handlers onerror mantendo HTML legítimo", async () => {
    const { container } = render(<TermoPage />);

    await waitFor(() => {
      expect(container.querySelector(".prose")).not.toBeNull();
    });

    const prose = container.querySelector(".prose")!;
    expect(prose.querySelector("script")).toBeNull();
    expect(prose.querySelector("[onerror]")).toBeNull();
    expect(prose.innerHTML).not.toMatch(/onerror\s*=/i);
    expect(prose.innerHTML).not.toMatch(/<script/i);
    expect(prose.querySelector("strong")).not.toBeNull();
    expect(prose.textContent).toContain("Maria");
    expect(prose.textContent).toContain("Silva");
  });
});
