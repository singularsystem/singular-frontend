import { buildSugestoesPorCategoria } from "@/lib/paee_helpers";
import { portageData } from "@/lib/portage-data";

describe("buildSugestoesPorCategoria key-based lookup", () => {
  it("looks up Portage questions by response key even when keys are sparse/out of order", () => {
    const questions = portageData["7-mais"];
    expect(questions.length).toBeGreaterThan(5);

    const targetIndex = 4; // key "5"
    const targetQuestion = questions[targetIndex];
    const otherIndex = 0; // key "1"

    const portage = {
      ageRange: "7 anos ou mais",
      responses: {
        // Sparse object with only key "5" (index 4) and key "1" (index 0) out of order
        "5": {
          response: "Ainda Não",
          category: targetQuestion.category,
        },
        "1": {
          response: "Sozinho",
          category: questions[otherIndex].category,
        },
      },
    };

    const result = buildSugestoesPorCategoria(portage);
    const items = result[targetQuestion.category] ?? [];

    expect(items).toHaveLength(1);
    expect(items[0].index).toBe(targetIndex);
    expect(items[0].suggestion).toBe(targetQuestion.suggestion_ainda_nao);
  });

  it("returns empty map when all responses are Sozinho", () => {
    const questions = portageData["7-mais"];
    const portage = {
      ageRange: "7 anos ou mais",
      responses: {
        "1": { response: "Sozinho", category: questions[0].category },
        "2": { response: "Sozinho", category: questions[1].category },
      },
    };

    const result = buildSugestoesPorCategoria(portage);
    expect(Object.keys(result)).toHaveLength(0);
  });
});
