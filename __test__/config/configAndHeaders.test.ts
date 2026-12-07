import * as fs from "fs";
import * as path from "path";

const FRONTEND_ROOT = path.resolve(__dirname, "../..");

const CHECKOUT_ENV_VARS = [
  "NEXT_PUBLIC_CHECKOUT_URL_STANDARD",
  "NEXT_PUBLIC_CHECKOUT_URL_GOLDEN",
  "NEXT_PUBLIC_CHECKOUT_URL_EMPRESA",
  "NEXT_PUBLIC_BILLING_URL",
  "NEXT_PUBLIC_CHECKOUT_URL",
];

describe("Configuração de build, README e cabeçalhos (Task 6.4)", () => {
  it("Dockerfile declares ARG and ENV for all checkout variables in the builder stage", () => {
    const dockerfile = fs.readFileSync(
      path.join(FRONTEND_ROOT, "Dockerfile"),
      "utf8"
    );

    const builderStart = dockerfile.indexOf("AS builder");
    const runnerStart = dockerfile.indexOf("AS runner");
    expect(builderStart).toBeGreaterThan(-1);
    expect(runnerStart).toBeGreaterThan(builderStart);

    const builderStage = dockerfile.slice(builderStart, runnerStart);

    for (const varName of CHECKOUT_ENV_VARS) {
      expect(builderStage).toMatch(new RegExp(`ARG\\s+${varName}\\b`));
      expect(builderStage).toMatch(
        new RegExp(`ENV\\s+${varName}=\\$${varName}\\b`)
      );
    }
  });

  it("README.md documents every checkout variable and build-time notice", () => {
    const readme = fs.readFileSync(
      path.join(FRONTEND_ROOT, "README.md"),
      "utf8"
    );

    for (const varName of CHECKOUT_ENV_VARS) {
      expect(readme).toContain(varName);
    }

    expect(readme.toLowerCase()).toMatch(/fixadas no momento do build|novo build/);
    expect(readme).toContain(
      "https://app.singularsystem.com.br/checkout/retorno"
    );
  });

  it("next.config.mjs defines Referrer-Policy: no-referrer on /primeiro-acesso and /recuperar-senha/redefinir", async () => {
    const configPath = path.join(FRONTEND_ROOT, "next.config.mjs");
    const content = fs.readFileSync(configPath, "utf8");

    expect(content).toContain("Referrer-Policy");
    expect(content).toContain("no-referrer");
    expect(content).toContain("/primeiro-acesso");
    expect(content).toContain("/recuperar-senha/redefinir");
  });
});
