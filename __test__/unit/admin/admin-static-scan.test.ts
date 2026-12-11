import * as fs from "fs";
import * as path from "path";

const FRONTEND_ROOT = path.resolve(__dirname, "../../..");

const TARGET_DIRS = [
  path.join(FRONTEND_ROOT, "source/model/entities/admin"),
  path.join(FRONTEND_ROOT, "source/model/repositories/admin"),
  path.join(FRONTEND_ROOT, "source/infrastructure/admin"),
  path.join(FRONTEND_ROOT, "source/view-model/admin"),
  path.join(FRONTEND_ROOT, "source/view/components/admin"),
  path.join(FRONTEND_ROOT, "source/view/screens/admin"),
  path.join(FRONTEND_ROOT, "app/admin/tenants"),
  path.join(FRONTEND_ROOT, "app/admin/auditoria"),
  path.join(FRONTEND_ROOT, "app/admin/checkout"),
];

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      files.push(full);
    }
  }
  return files;
}

describe("Varredura estática do Painel Admin (Req 18.1, 18.2)", () => {
  const adminFiles = TARGET_DIRS.flatMap(collectTsFiles);

  test("existem arquivos novos do Painel Admin para inspecionar", () => {
    expect(adminFiles.length).toBeGreaterThanOrEqual(20);
  });

  test("nenhum arquivo novo usa cores hexadecimais ou paletas Tailwind fora de brand-* / tokens semânticos", () => {
    const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;
    const nonBrandTailwindPattern =
      /\b(?:bg|text|border|ring|from|to|via)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;

    const violations: string[] = [];
    for (const file of adminFiles) {
      const content = fs.readFileSync(file, "utf8");
      const hexMatches = content.match(hexPattern);
      const colorMatches = content.match(nonBrandTailwindPattern);
      if (hexMatches || colorMatches) {
        violations.push(
          `${path.relative(FRONTEND_ROOT, file)}: hex=${JSON.stringify(hexMatches)} tailwind=${JSON.stringify(colorMatches)}`,
        );
      }
    }

    expect(violations).toEqual([]);
  });

  test("nenhum arquivo novo contém chamadas fetch diretas ou campos clínicos", () => {
    const clinicalPattern = /\b(anamnesis|prontuario|diagnostico|laudo|medicalRecord)\b/i;
    const rawFetchPattern = /\bfetch\s*\(/;

    const violations: string[] = [];
    for (const file of adminFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (clinicalPattern.test(content)) {
        violations.push(`${path.relative(FRONTEND_ROOT, file)}: clinical reference`);
      }
      if (rawFetchPattern.test(content)) {
        violations.push(`${path.relative(FRONTEND_ROOT, file)}: raw fetch()`);
      }
    }

    expect(violations).toEqual([]);
  });
});
