import { getFilteredFaqData, getQuickChipsForPlan } from "@/lib/faq-plan-filter";

describe("Help Center plan filtering", () => {
  test("Golden plan excludes clinical scales, Relatório Biopsicossocial promises, AEE general report, and XLS batch import", () => {
    const golden = getFilteredFaqData("Golden");
    const categoryIds = golden.categorias.map((c) => c.id);

    expect(categoryIds).not.toContain("escalas");
    expect(categoryIds).not.toContain("cadastros");

    const questionIds = golden.perguntas.map((q) => q.id);
    expect(questionIds).not.toContain("esc-01");
    expect(questionIds).not.toContain("esc-03");
    expect(questionIds).not.toContain("cad-01");
    expect(questionIds).not.toContain("das-02");
    expect(questionIds).not.toContain("das-03");
    expect(questionIds).not.toContain("alu-07");
    expect(questionIds).not.toContain("ass-02");

    expect(questionIds).toContain("priv-planos-01");
    expect(questionIds).toContain("priv-ass-01");
    expect(questionIds).toContain("priv-rascunho-01");

    const chips = getQuickChipsForPlan("Golden");
    expect(chips).not.toContain("planilha");
    expect(chips).not.toContain("números diferentes");
    expect(golden.modelo_de_chamado).not.toMatch(/Município:/);
  });

  test("Standard plan also excludes clinical scales and municipal items", () => {
    const standard = getFilteredFaqData("Standard");
    expect(standard.categorias.map((c) => c.id)).not.toContain("escalas");
    expect(standard.categorias.map((c) => c.id)).not.toContain("cadastros");
  });

  test("Publico plan retains all municipal, scales, and batch import entries", () => {
    const publico = getFilteredFaqData("Publico");
    expect(publico.categorias.map((c) => c.id)).toContain("escalas");
    expect(publico.categorias.map((c) => c.id)).toContain("cadastros");
    expect(publico.perguntas.map((q) => q.id)).toContain("cad-01");
    expect(publico.perguntas.map((q) => q.id)).toContain("das-03");
  });
});
