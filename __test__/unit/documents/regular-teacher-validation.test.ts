import {
  REQUIRED_QUESTIONNAIRE_FIELDS,
  REQUIRED_SCREENING_FIELDS,
  validateCaseStudy,
  validateQuestionnaire,
  validateScreening,
} from "@/lib/regular-teacher-validation";

describe("Regular teacher document completeness validation", () => {
  test("empty questionnaire is incomplete with 14 missing fields", () => {
    const result = validateQuestionnaire({});
    expect(result.isComplete).toBe(false);
    expect(result.answeredCount).toBe(0);
    expect(result.totalRequired).toBe(14);
    expect(result.missingFields).toHaveLength(14);
  });

  test("fully filled questionnaire is complete", () => {
    const data: Record<string, string> = {};
    for (const field of REQUIRED_QUESTIONNAIRE_FIELDS) {
      data[field.key] = field.key === "developmentLevel" ? "Na Média" : "Resposta";
    }
    const result = validateQuestionnaire(data);
    expect(result.isComplete).toBe(true);
    expect(result.missingFields).toHaveLength(0);
  });

  test("empty screening is incomplete and rejects Nenhum(a)", () => {
    const result = validateScreening({
      limitedVocabulary: "Nenhum(a)",
    });
    expect(result.isComplete).toBe(false);
    expect(result.totalRequired).toBe(REQUIRED_SCREENING_FIELDS.length);
    expect(result.answeredCount).toBe(0);
  });

  test("validateCaseStudy requires both questionnaire and screening complete", () => {
    const q: Record<string, string> = {};
    for (const field of REQUIRED_QUESTIONNAIRE_FIELDS) {
      q[field.key] = field.key === "developmentLevel" ? "Na Média" : "Resposta";
    }
    expect(validateCaseStudy({ questionnaire: q, screening: {} }).isComplete).toBe(false);

    const s: Record<string, string> = {};
    for (const field of REQUIRED_SCREENING_FIELDS) {
      s[field.key] = "Sim";
    }
    expect(validateCaseStudy({ questionnaire: q, screening: s }).isComplete).toBe(true);
  });
});
