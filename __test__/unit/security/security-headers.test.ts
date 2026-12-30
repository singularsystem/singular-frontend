import * as fs from "fs";
import * as path from "path";

const FRONTEND_ROOT = path.resolve(__dirname, "../../..");

type HeaderEntry = { key: string; value: string };
type HeaderRule = { source: string; headers: HeaderEntry[] };

async function loadHeaderRules(): Promise<HeaderRule[]> {
  const configPath = path.join(FRONTEND_ROOT, "next.config.mjs");
  const raw = fs.readFileSync(configPath, "utf8");
  const cjsCode = raw.replace(/export\s+default\s+nextConfig\s*;?/, "return nextConfig;");
  // eslint-disable-next-line no-new-func
  const nextConfig = new Function("process", cjsCode)(process);
  return nextConfig.headers();
}

describe("Etapa 4 — Cabeçalhos globais de segurança em next.config.mjs", () => {
  it("aplica CSP enforcing, HSTS e headers de segurança globais em /:path*", async () => {
    const rules = await loadHeaderRules();

    const globalIdx = rules.findIndex((r) => r.source === "/:path*");
    const firstAccessIdx = rules.findIndex((r) => r.source === "/primeiro-acesso");
    const resetPwdIdx = rules.findIndex((r) => r.source === "/recuperar-senha/redefinir");

    expect(globalIdx).toBeGreaterThanOrEqual(0);
    expect(firstAccessIdx).toBeGreaterThan(globalIdx);
    expect(resetPwdIdx).toBeGreaterThan(globalIdx);

    const globalHeaders = new Map(
      rules[globalIdx].headers.map((h) => [h.key, h.value])
    );

    expect(globalHeaders.get("X-Content-Type-Options")).toBe("nosniff");
    expect(globalHeaders.get("X-Frame-Options")).toBe("DENY");
    expect(globalHeaders.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(globalHeaders.get("Permissions-Policy")).toBe(
      "camera=(), microphone=(), geolocation=()"
    );
    expect(globalHeaders.get("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains; preload"
    );

    const csp = globalHeaders.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("connect-src 'self' https:");
    expect(globalHeaders.get("Content-Security-Policy-Report-Only")).toBeUndefined();

    for (const idx of [firstAccessIdx, resetPwdIdx]) {
      const routeHeaders = new Map(
        rules[idx].headers.map((h) => [h.key, h.value])
      );
      expect(routeHeaders.get("Referrer-Policy")).toBe("no-referrer");
    }
  });
});
