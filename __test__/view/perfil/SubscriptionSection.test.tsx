import React from "react";
import { render, screen } from "@testing-library/react";

const mockUseAuth = jest.fn();

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockUseAuth(),
}));

import { SubscriptionSection } from "@/components/perfil/subscription-section";

function asUser(partial: Record<string, unknown>) {
  mockUseAuth.mockReturnValue({ user: { id: "u1", email: "a@b.com", ...partial } });
}

describe("SubscriptionSection (Minha assinatura)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("mostra plano, situação e próxima renovação para assinatura ativa", () => {
    asUser({ planType: "Standard", planStatus: "Active", planEndDate: "2027-02-10T12:00:00Z" });
    render(<SubscriptionSection />);

    expect(screen.getByText("Minha assinatura")).toBeTruthy();
    expect(screen.getByText("Standard")).toBeTruthy();
    expect(screen.getByText("Ativa")).toBeTruthy();
    expect(screen.getByText("Próxima renovação")).toBeTruthy();
    expect(screen.getByText("10/02/2027")).toBeTruthy();
  });

  it("assinatura suspensa mostra 'Acesso até' e a situação Suspensa", () => {
    asUser({ planType: "Golden", planStatus: "Suspended", planEndDate: "2027-02-10T12:00:00Z" });
    render(<SubscriptionSection />);

    expect(screen.getByText("Suspensa")).toBeTruthy();
    expect(screen.getByText("Acesso até")).toBeTruthy();
  });

  it("o botão de reembolso abre o portal público da Greenn em nova aba, sem mencionar Kiwify", () => {
    asUser({ planType: "Standard", planStatus: "Active", planEndDate: "2027-02-10T12:00:00Z" });
    const { container } = render(<SubscriptionSection />);

    const link = screen.getByRole("link", { name: /Pedir reembolso \(até 7 dias\)/i });
    expect(link.getAttribute("href")).toBe("https://reclamacao.greenn.com.br/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect((container.textContent ?? "").toLowerCase()).not.toContain("kiwify");
  });

  it("o botão de cancelar assinatura abre a conta da Greenn em nova aba", () => {
    asUser({ planType: "Golden", planStatus: "Active", planEndDate: "2027-02-10T12:00:00Z" });
    render(<SubscriptionSection />);

    const link = screen.getByRole("link", { name: /Cancelar assinatura/i });
    expect(link.getAttribute("href")).toBe("https://adm.greenn.com.br/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("o botão de suporte abre um e-mail para o suporte", () => {
    asUser({ planType: "Standard", planStatus: "Active" });
    render(<SubscriptionSection />);

    const link = screen.getByRole("link", { name: /Falar com o suporte/i });
    expect(link.getAttribute("href")).toMatch(/^mailto:singularsystemm@gmail\.com\?subject=/);
  });

  it("sem data de renovação, omite a linha de data mas mantém os botões", () => {
    asUser({ planType: "Standard", planStatus: "Active", planEndDate: null });
    render(<SubscriptionSection />);

    expect(screen.queryByText("Próxima renovação")).toBeNull();
    expect(screen.getByRole("link", { name: /Falar com o suporte/i })).toBeTruthy();
  });

  it.each(["Publico", undefined])("conta sem plano privado (%p) não exibe a seção", (planType) => {
    asUser({ planType, planStatus: "Active" });
    const { container } = render(<SubscriptionSection />);
    expect(container.firstChild).toBeNull();
  });

  it("sem usuário carregado, não renderiza nada", () => {
    mockUseAuth.mockReturnValue({ user: null });
    const { container } = render(<SubscriptionSection />);
    expect(container.firstChild).toBeNull();
  });
});
