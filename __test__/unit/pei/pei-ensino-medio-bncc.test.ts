import {
  ORDEM_SERIES,
  disciplinasDisponiveis,
  formatBnccCode,
} from "@/types/pei";

const ENSINO_MEDIO_SERIES = [
  "1º Ano - Ensino Médio",
  "2º Ano - Ensino Médio",
  "3º Ano - Ensino Médio",
] as const;

const ENSINO_MEDIO_DISCIPLINAS = [
  "Língua Portuguesa",
  "Matemática",
  "Ciências",
  "História",
  "Geografia",
  "Inglês",
] as const;

describe("PEI Ensino Médio e alinhamento BNCC", () => {
  test("inclui 1º, 2º e 3º Ano do Ensino Médio em ORDEM_SERIES", () => {
    for (const serie of ENSINO_MEDIO_SERIES) {
      expect(ORDEM_SERIES).toContain(serie);
    }
  });

  test("possui questões com códigos BNCC EM13 válidos para todas as 6 disciplinas nos 3 anos", () => {
    for (const serie of ENSINO_MEDIO_SERIES) {
      const materias =
        disciplinasDisponiveis[serie as keyof typeof disciplinasDisponiveis];
      expect(materias).toBeDefined();

      for (const disciplina of ENSINO_MEDIO_DISCIPLINAS) {
        const questions =
          materias[disciplina as keyof typeof materias] as Array<{
            id: string;
            pergunta: string;
            sugestaoNao: string;
            sugestaoSimComMediacao: string;
          }>;

        expect(Array.isArray(questions)).toBe(true);
        expect(questions.length).toBeGreaterThan(0);

        for (const q of questions) {
          expect(q.id).toMatch(/^EM13[A-Z]{2,3}\d{2,3}$/i);
          expect(formatBnccCode(q.id)).toBe(q.id.toUpperCase());
          expect(q.pergunta.trim().length).toBeGreaterThan(0);
          expect(q.sugestaoNao.trim().length).toBeGreaterThan(0);
          expect(q.sugestaoSimComMediacao.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  test("formatBnccCode normaliza códigos EF, EM13 e chaves legadas lp1_*", () => {
    expect(formatBnccCode("ef01lp02")).toBe("EF01LP02");
    expect(formatBnccCode("EM13LGG101")).toBe("EM13LGG101");
    expect(formatBnccCode("em13mat301")).toBe("EM13MAT301");
    expect(formatBnccCode("lp1_leitura_1")).toBe("EF01LP16");
    expect(formatBnccCode("lp1_oralidade_1")).toBe("EF15LP09");
    expect(formatBnccCode("EI-0-1-1")).toBeNull();
    expect(formatBnccCode("")).toBeNull();
    expect(formatBnccCode(null)).toBeNull();
  });
});
