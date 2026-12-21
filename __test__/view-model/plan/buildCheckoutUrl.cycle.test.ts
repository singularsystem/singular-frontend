import fc from "fast-check";
import {
  buildCheckoutUrl,
  type CheckoutBillingCycle,
} from "@/source/view-model/plan/buildCheckoutUrl";
import type { CheckoutEnvVars } from "@/source/infrastructure/common/config/env";

const ALL_VARS: CheckoutEnvVars = {
  standard: "https://payfast.greenn.com.br/std-mensal",
  golden: "https://payfast.greenn.com.br/gld-mensal",
  standardTrimestral: "https://payfast.greenn.com.br/std-tri",
  standardAnual: "https://payfast.greenn.com.br/std-anual",
  goldenTrimestral: "https://payfast.greenn.com.br/gld-tri",
  goldenAnual: "https://payfast.greenn.com.br/gld-anual",
  empresa: "https://payfast.greenn.com.br/empresa",
  billing: "https://billing.singularsystem.com.br/pay",
  fallback: "https://payfast.greenn.com.br/fallback",
};

function direct(
  plan: "Standard" | "Golden" | "Empresa",
  variaveis: Partial<CheckoutEnvVars>,
  cicloCobranca?: CheckoutBillingCycle,
  emailConta?: string
) {
  return buildCheckoutUrl({
    planoAtual: plan,
    motivoBloqueio: "direct",
    variaveis,
    cicloCobranca,
    emailConta,
  });
}

describe("buildCheckoutUrl com ciclo de cobrança", () => {
  it.each([
    ["Standard", "mensal", ALL_VARS.standard],
    ["Standard", "trimestral", ALL_VARS.standardTrimestral],
    ["Standard", "anual", ALL_VARS.standardAnual],
    ["Golden", "mensal", ALL_VARS.golden],
    ["Golden", "trimestral", ALL_VARS.goldenTrimestral],
    ["Golden", "anual", ALL_VARS.goldenAnual],
  ] as const)("%s + %s usa a variável do ciclo", (plan, ciclo, expected) => {
    const res = direct(plan, ALL_VARS, ciclo);
    expect(res.url).toBe(expected);
    expect(res.targetProduct).toBe(plan);
  });

  it.each([
    ["Standard", "trimestral", "standardTrimestral"],
    ["Standard", "anual", "standardAnual"],
    ["Golden", "trimestral", "goldenTrimestral"],
    ["Golden", "anual", "goldenAnual"],
  ] as const)(
    "%s + %s sem variável do ciclo devolve url nula (sem fallback para mensal nem NEXT_PUBLIC_CHECKOUT_URL)",
    (plan, ciclo, key) => {
      for (const missing of ["", "   ", "http://payfast.greenn.com.br/x", "nao-e-url", undefined]) {
        const vars: Partial<CheckoutEnvVars> = { ...ALL_VARS, [key]: missing };
        const res = direct(plan, vars, ciclo);
        expect(res.url).toBeNull();
        expect(res.targetProduct).toBe(plan);
      }
    }
  );

  it("mensal mantém o fallback para NEXT_PUBLIC_CHECKOUT_URL", () => {
    const vars = { ...ALL_VARS, standard: "", golden: "http://inseguro" };
    expect(direct("Standard", vars, "mensal").url).toBe(ALL_VARS.fallback);
    expect(direct("Golden", vars, "mensal").url).toBe(ALL_VARS.fallback);
  });

  it("sem ciclo o comportamento é idêntico ao antigo (mensal + fallback)", () => {
    expect(direct("Standard", ALL_VARS).url).toBe(ALL_VARS.standard);
    expect(direct("Golden", ALL_VARS).url).toBe(ALL_VARS.golden);
    const vars = { ...ALL_VARS, standard: "" };
    expect(direct("Standard", vars).url).toBe(ALL_VARS.fallback);
    expect(direct("Standard", vars).url).toEqual(
      direct("Standard", vars, "mensal").url
    );
  });

  it("Empresa ignora o ciclo", () => {
    for (const ciclo of ["mensal", "trimestral", "anual"] as const) {
      expect(direct("Empresa", ALL_VARS, ciclo).url).toBe(ALL_VARS.empresa);
    }
  });

  it("aplica email e remove cpf/phone também no ciclo anual", () => {
    const vars = {
      ...ALL_VARS,
      goldenAnual: "https://payfast.greenn.com.br/gld-anual?cpf=1&phone=2&utm=x",
    };
    const res = direct("Golden", vars, "anual", "Ana@Escola.com");
    expect(res.url).toBe(
      "https://payfast.greenn.com.br/gld-anual?utm=x&email=Ana%40Escola.com"
    );
  });

  it("rejeita URL anual acima de 2048 caracteres", () => {
    const vars = {
      ...ALL_VARS,
      standardAnual: `https://payfast.greenn.com.br/${"a".repeat(2050)}`,
    };
    expect(direct("Standard", vars, "anual").url).toBeNull();
  });

  // Propriedade: a URL devolvida nunca vem de outro ciclo/plano.
  it("Propriedade: URL é nula ou começa exatamente com a variável do plano+ciclo", () => {
    const urlOrJunk = fc.oneof(
      fc.constant(""),
      fc.constant(undefined),
      fc.webUrl({ validSchemes: ["https"] }),
      fc.webUrl({ validSchemes: ["http"] }),
      fc.string()
    );

    fc.assert(
      fc.property(
        fc.constantFrom("Standard" as const, "Golden" as const),
        fc.constantFrom<CheckoutBillingCycle>("mensal", "trimestral", "anual"),
        fc.record({
          standard: urlOrJunk,
          golden: urlOrJunk,
          standardTrimestral: urlOrJunk,
          standardAnual: urlOrJunk,
          goldenTrimestral: urlOrJunk,
          goldenAnual: urlOrJunk,
        }),
        fc.option(fc.emailAddress(), { nil: undefined }),
        (plan, ciclo, cycleVars, email) => {
          // fallback vazio: a propriedade trata apenas das 6 variáveis de planos.
          const variaveis: Partial<CheckoutEnvVars> = {
            ...cycleVars,
            empresa: ALL_VARS.empresa,
            fallback: "",
          };
          const key =
            ciclo === "mensal"
              ? plan === "Standard"
                ? "standard"
                : "golden"
              : `${plan === "Standard" ? "standard" : "golden"}${
                  ciclo === "trimestral" ? "Trimestral" : "Anual"
                }`;
          const expectedRaw = (cycleVars as Record<string, string | undefined>)[key];

          const res = direct(plan, variaveis, ciclo, email);
          if (res.url === null) return;

          expect(typeof expectedRaw).toBe("string");
          const trimmedRaw = (expectedRaw as string).trim();
          const expected = new URL(trimmedRaw);
          const actual = new URL(res.url);
          expect(actual.origin).toBe(expected.origin);
          expect(actual.pathname).toBe(expected.pathname);
          // Sem alteração de query o seletor devolve a variável literal;
          // com email/cpf/phone reconstrói a partir de origin+pathname.
          const startsWithVar =
            res.url.startsWith(trimmedRaw.split(/[?#]/)[0]) ||
            res.url.startsWith(`${expected.origin}${expected.pathname}`);
          expect(startsWithVar).toBe(true);
        }
      ),
      { numRuns: 200 }
    );
  });
});
