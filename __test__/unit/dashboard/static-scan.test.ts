import fs from "fs";
import path from "path";

const FRONTEND_ROOT = path.resolve(__dirname, "../../..");

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFilesRecursive(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe("Varredura estática dos arquivos da Spec 3.3b", () => {
  const modelFiles = listFilesRecursive(
    path.join(FRONTEND_ROOT, "source/model/entities/dashboard"),
  );
  const viewModelFiles = listFilesRecursive(
    path.join(FRONTEND_ROOT, "source/view-model/dashboard"),
  );
  const infraFiles = listFilesRecursive(
    path.join(FRONTEND_ROOT, "source/infrastructure/dashboard/pdf"),
  );
  const componentFiles = listFilesRecursive(
    path.join(FRONTEND_ROOT, "source/view/components/dashboard"),
  );
  const screenFile = path.join(
    FRONTEND_ROOT,
    "source/view/screens/dashboard/DashboardScreen.tsx",
  );
  const pageFile = path.join(FRONTEND_ROOT, "app/dashboard/page.tsx");

  const allTouchedFiles = [
    ...modelFiles,
    ...viewModelFiles,
    ...infraFiles,
    ...componentFiles,
    screenFile,
  ];

  test("nenhum arquivo novo ou alterado contém cores hex proibidas ou bg-[#...]", () => {
    const forbidden = /(#0B192C|#FF6500|#111C4E|bg-\[#)/i;
    for (const file of allTouchedFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(forbidden);
    }
  });

  test("camadas model/ e view-model/ do dashboard nunca importam de view/", () => {
    for (const file of [...modelFiles, ...viewModelFiles]) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/from\s+['"][^'"]*\/view\//);
    }
  });

  test("model/entities/dashboard/ não possui I/O (fetch, axios, jspdf, html2canvas)", () => {
    for (const file of modelFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/\b(fetch|axios|jspdf|html2canvas)\b/i);
    }
  });

  test("app/dashboard/page.tsx apenas monta DashboardScreen", () => {
    const content = fs.readFileSync(pageFile, "utf8");
    expect(content).toContain("DashboardScreen");
    expect(content.split("\n").length).toBeLessThanOrEqual(15);
  });
});
