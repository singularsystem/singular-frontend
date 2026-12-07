import { readFileSync } from "fs";
import { join } from "path";
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
}));

jest.mock("@/components/brand/brand-logo", () => ({
  BrandLogo: () => <div data-testid="brand-logo">Singular</div>,
}));

// IntersectionObserver mock para RevealOnScroll
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).IntersectionObserver = MockIntersectionObserver;

import { env } from "@/source/infrastructure/common/config/env";
import LandingPage from "@/app/page";
import CadastroRedirectPage from "@/app/cadastro/page";

describe("Landing page e redirecionamento de /cadastro (Task 13.3)", () => {
  const originalOpen = window.open;
  let openSpy: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    env.resetOverrides();
    openSpy = jest.fn();
    window.open = openSpy;
  });

  afterEach(() => {
    window.open = originalOpen;
    env.resetOverrides();
  });

  it("opens Standard and Golden checkout directly via Seletor_Checkout, has no /cadastro links, and shows the 7-day guarantee text while keeping 100% Gratuito", () => {
    env.checkoutUrlStandard = "https://pay.kiwify.com.br/std";
    env.checkoutUrlGolden = "https://pay.kiwify.com.br/gld";

    const { container } = render(<LandingPage />);

    // Nenhum link para /cadastro
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.some((a) => a.getAttribute("href") === "/cadastro")).toBe(
      false
    );

    // Garantia de 7 dias anunciada no lugar de "teste grátis" (Kiwify não oferece trial em assinaturas)
    const fullText = container.textContent ?? "";
    expect(fullText).toContain("Garantia de 7 dias para Professores");
    expect(fullText).toContain(
      "Teste por 7 dias sem compromisso. Se não gostar, devolvemos 100% do seu dinheiro."
    );
    expect(fullText).not.toMatch(/dias grátis/i);
    // O selo fica dentro do Dialog (fechado por padrão): verifica no fonte da landing.
    const landingSource = readFileSync(join(process.cwd(), "app", "page.tsx"), "utf8");
    expect(landingSource).toContain("Assinatura Individual • Garantia de 7 dias");
    // Notas de preço das abas Mensal/Trimestral (a aba Anual é a padrão).
    expect(landingSource).toContain("Cobrado mensalmente • Garantia de 7 dias");
    expect(landingSource).toContain("Plano trimestral (8% OFF) • Garantia de 7 dias");
    expect(landingSource).not.toMatch(/dias grátis/i);

    // Mantém "100% Gratuito" do bloco de integração Astra
    expect(fullText).toContain("100% Gratuito");

    const planButtons = screen.getAllByRole("button", {
      name: /Assinar com garantia de 7 dias/i,
    });
    expect(planButtons).toHaveLength(2);

    // Ordem no DOM: Standard, depois Golden
    fireEvent.click(planButtons[0]);
    expect(openSpy).toHaveBeenCalledWith(
      "https://pay.kiwify.com.br/std",
      "_blank",
      "noopener,noreferrer"
    );

    fireEvent.click(planButtons[1]);
    expect(openSpy).toHaveBeenCalledWith(
      "https://pay.kiwify.com.br/gld",
      "_blank",
      "noopener,noreferrer"
    );
  });

  it("displays unavailable message when Standard checkout URL is missing, and opens quotation modal for Empresa when Empresa URL is missing", () => {
    env.checkoutUrlStandard = "";
    env.checkoutUrlGolden = "";
    env.checkoutUrlEmpresa = "";
    env.checkoutUrl = "";

    render(<LandingPage />);

    fireEvent.click(
      screen.getAllByRole("button", { name: /Assinar com garantia de 7 dias/i })[0]
    );
    expect(openSpy).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Compra indisponível no momento/i)
    ).toBeTruthy();

    // No layout minimalista, Empresa fica na aba "Escolas & Redes"
    fireEvent.click(screen.getByRole("button", { name: /^Escolas & Redes$/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Configurar Acessos da Escola/i })
    );
    expect(screen.getByText(/Cotação de Múltiplas Senhas/i)).toBeTruthy();
  });

  it("/cadastro redirects anonymous visitor immediately to /#planos without showing registration form", () => {
    render(<CadastroRedirectPage />);

    expect(mockReplace).toHaveBeenCalledWith("/#planos");
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
