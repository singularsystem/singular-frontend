import * as fs from "fs";
import * as path from "path";

const FRONTEND_ROOT = path.resolve(__dirname, "../../..");

const TARGET_FILES = [
  "app/primeiro-acesso/page.tsx",
  "app/recuperar-senha/page.tsx",
  "app/recuperar-senha/redefinir/page.tsx",
  "app/checkout/retorno/page.tsx",
  "app/login/page.tsx",
  "app/cadastro/page.tsx",
  "app/page.tsx",
  "components/protected-route.tsx",
  "source/view/components/first-access/AccountMismatchNotice.tsx",
  "source/view/components/first-access/ResendFirstAccessForm.tsx",
  "source/view/components/dashboard/ProfileReminderBanner.tsx",
  "source/view/components/plan/UpgradeModal.tsx",
  "source/view/components/plan/PlanBlockedScreen.tsx",
  "components/perfil/subscription-section.tsx",
];

describe("Textos, marca e idioma das telas novas e alteradas (Task 15.1)", () => {
  const legacyTerm = "ip" + "aags";
  const hexColorRegex = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b/g;

  it.each(TARGET_FILES)(
    "%s omits legacy brand term, omits 'Carregando...', and omits hardcoded brand hex colors",
    (relPath) => {
      const content = fs.readFileSync(
        path.join(FRONTEND_ROOT, relPath),
        "utf8"
      );

      expect(content.toLowerCase()).not.toContain(legacyTerm);
      expect(content).not.toContain("Carregando...");
      expect(content.match(hexColorRegex)).toBeNull();
    }
  );

  it("Modo_Link in app/primeiro-acesso/page.tsx omits 'senha padrão'", () => {
    const content = fs.readFileSync(
      path.join(FRONTEND_ROOT, "app/primeiro-acesso/page.tsx"),
      "utf8"
    );
    expect(content.toLowerCase()).not.toContain("senha padrão");
  });

  it("every bg-brand-orange button className in new/modified screens pairs with text-brand-navy", () => {
    const classNameRegex = /className\s*=\s*"([^"]*(?:^|\s)bg-brand-orange(?:\s|")[^"]*)"/g;

    for (const relPath of TARGET_FILES) {
      const content = fs.readFileSync(
        path.join(FRONTEND_ROOT, relPath),
        "utf8"
      );
      let match: RegExpExecArray | null;
      while ((match = classNameRegex.exec(content)) !== null) {
        const cls = match[1];
        // Ignora overlays translúcidos, seleção de texto e elementos decorativos sem texto (barras/pontos)
        if (
          cls.includes("bg-brand-orange/") ||
          cls.includes("selection:bg-brand-orange") ||
          cls.includes("h-0.5") ||
          cls.includes("h-[2.5px]") ||
          cls.includes("h-2 w-2") ||
          cls.includes("h-1.5 w-1.5") ||
          cls.includes("w-1.5 h-1.5") ||
          cls.includes("h-full ")
        ) {
          continue;
        }
        expect(cls).toContain("text-brand-navy");
      }
    }
  });
});
