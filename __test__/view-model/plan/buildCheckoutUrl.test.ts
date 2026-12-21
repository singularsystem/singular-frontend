import { buildCheckoutUrl } from "@/source/view-model/plan/buildCheckoutUrl";

const ALL_VARS = {
  standard: "https://payfast.greenn.com.br/std?src=landing",
  golden: "https://payfast.greenn.com.br/gld?src=upgrade",
  empresa: "https://payfast.greenn.com.br/emp?src=upgrade",
  billing: "https://billing.singularsystem.com.br/portal?ref=app",
  fallback: "https://payfast.greenn.com.br/fallback",
};

describe("buildCheckoutUrl unit tests (Task 12.3)", () => {
  it("Standard + quota -> Golden", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "quota",
      variaveis: ALL_VARS,
      emailConta: "prof@escola.com",
    });
    expect(res.targetProduct).toBe("Golden");
    expect(res.url).toBe(
      "https://payfast.greenn.com.br/gld?src=upgrade&email=prof%40escola.com"
    );
  });

  it("Standard + featureUnavailable -> Empresa", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "feature",
      variaveis: ALL_VARS,
    });
    expect(res.targetProduct).toBe("Empresa");
    expect(res.url).toBe("https://payfast.greenn.com.br/emp?src=upgrade");
  });

  it("Golden + featureUnavailable -> Empresa", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Golden",
      motivoBloqueio: "feature",
      variaveis: ALL_VARS,
    });
    expect(res.targetProduct).toBe("Empresa");
    expect(res.url).toBe("https://payfast.greenn.com.br/emp?src=upgrade");
  });

  it("Golden + quota -> none", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Golden",
      motivoBloqueio: "quota",
      variaveis: ALL_VARS,
    });
    expect(res.targetProduct).toBe("none");
    expect(res.url).toBeNull();
  });

  it("Standard or Golden + userLimit -> Empresa", () => {
    expect(
      buildCheckoutUrl({
        planoAtual: "Standard",
        motivoBloqueio: "userLimit",
        variaveis: ALL_VARS,
      }).targetProduct
    ).toBe("Empresa");
    expect(
      buildCheckoutUrl({
        planoAtual: "Golden",
        motivoBloqueio: "userLimit",
        variaveis: ALL_VARS,
      }).targetProduct
    ).toBe("Empresa");
  });

  it("Empresa + any reason -> none", () => {
    for (const reason of ["quota", "feature", "userLimit"] as const) {
      const res = buildCheckoutUrl({
        planoAtual: "Empresa",
        motivoBloqueio: reason,
        variaveis: ALL_VARS,
      });
      expect(res.targetProduct).toBe("none");
      expect(res.url).toBeNull();
    }
  });

  it("uses NEXT_PUBLIC_CHECKOUT_URL fallback when product URL is missing or non-https", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "quota",
      variaveis: {
        golden: "http://insecure.greenn.com.br/gld",
        fallback: "https://payfast.greenn.com.br/fallback",
      },
    });
    expect(res.targetProduct).toBe("Golden");
    expect(res.url).toBe("https://payfast.greenn.com.br/fallback");
  });

  it("discards non-https URLs and returns null when fallback is also invalid", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "quota",
      variaveis: {
        golden: "http://payfast.greenn.com.br/gld",
        fallback: "ftp://payfast.greenn.com.br/fb",
      },
    });
    expect(res.url).toBeNull();
  });

  it("replaces existing email, removes cpf/phone, preserves parameter order and decodes email identically", () => {
    const email = "Maria.Clara+AEE@Singular.com.br";
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "quota",
      variaveis: {
        golden:
          "https://payfast.greenn.com.br/gld?utm_source=app&cpf=12345678900&email=antigo@x.com&phone=11999999999&utm_campaign=m4",
      },
      emailConta: email,
    });

    expect(res.url).not.toBeNull();
    const parsed = new URL(res.url!);
    expect(Array.from(parsed.searchParams.entries())).toEqual([
      ["utm_source", "app"],
      ["email", email],
      ["utm_campaign", "m4"],
    ]);
    expect(parsed.searchParams.get("email")).toBe(email);
  });

  it("omits email param when account email is absent", () => {
    const res = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "quota",
      variaveis: {
        golden: "https://payfast.greenn.com.br/gld?email=old@x.com&src=test",
      },
      emailConta: null,
    });
    expect(res.url).toBe("https://payfast.greenn.com.br/gld?src=test");
  });

  it("uses billingUrl for PastDue/Suspended and sets RA3 warning only on PastDue without billingUrl", () => {
    const withBilling = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "pastDue",
      estadoAssinatura: "PastDue",
      variaveis: ALL_VARS,
    });
    expect(withBilling.usedBillingUrl).toBe(true);
    expect(withBilling.needsNewSubscriptionWarning).toBe(false);
    expect(withBilling.url).toContain("billing.singularsystem.com.br");

    const pastDueNoBilling = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "pastDue",
      estadoAssinatura: "PastDue",
      variaveis: { ...ALL_VARS, billing: "" },
    });
    expect(pastDueNoBilling.usedBillingUrl).toBe(false);
    expect(pastDueNoBilling.needsNewSubscriptionWarning).toBe(true);
    expect(pastDueNoBilling.url).toContain("payfast.greenn.com.br/std");

    const suspendedNoBilling = buildCheckoutUrl({
      planoAtual: "Standard",
      motivoBloqueio: "suspended",
      estadoAssinatura: "Suspended",
      variaveis: { ...ALL_VARS, billing: "" },
    });
    expect(suspendedNoBilling.needsNewSubscriptionWarning).toBe(false);
    expect(suspendedNoBilling.url).toContain("payfast.greenn.com.br/std");
  });
});
