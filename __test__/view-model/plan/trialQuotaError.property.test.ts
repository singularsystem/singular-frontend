import * as fc from "fast-check";
import {
  formatTrialReleaseDate,
  buildTrialQuotaDisplayMessage,
  parseTrialQuotaExceededBody,
} from "@/source/view-model/plan/trialQuotaError";
import { classifyBlock } from "@/source/infrastructure/plan/classifyBlock";

// Feature: garantia-7-dias-antiabuso, Property 11: Formatação da data de liberação no frontend, com tolerância a ausência/invalidez
// Validates: Requirements 2.3, 2.5
describe("Feature: garantia-7-dias-antiabuso, Property 11: Formatação da data de liberação no frontend, com tolerância a ausência/invalidez", () => {
  it("formats any valid UTC ISO date to America/Sao_Paulo dd/MM/yyyy HH:mm and handles missing/invalid dates without throwing", () => {
    const validUtcDateArb = fc
      .integer({
        min: Date.UTC(2024, 0, 1, 0, 0, 0),
        max: Date.UTC(2030, 11, 31, 23, 59, 0),
      })
      .map((ms) => new Date(ms).toISOString());

    const invalidDateArb = fc.oneof(
      fc.constant(null),
      fc.constant(undefined),
      fc.constant(""),
      fc.constant("   "),
      fc.constant("not-a-date"),
      fc.constant("2026-13-45T99:99:99Z"),
      fc.constant("10/12/2026"),
      fc.string({ minLength: 0, maxLength: 30 }).filter((s) => !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s.trim()))
    );

    const opTypeArb = fc.constantFrom<"IA" | "PDF">("IA", "PDF");

    fc.assert(
      fc.property(validUtcDateArb, invalidDateArb, opTypeArb, (validIso, invalidVal, opType) => {
        // 1. Data UTC válida -> formato dd/MM/yyyy HH:mm no fuso America/Sao_Paulo
        const res = formatTrialReleaseDate(validIso);
        expect(res.hasValidDate).toBe(true);
        expect(res.formatted).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);

        const refFmt = new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Sao_Paulo",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).formatToParts(new Date(validIso));
        const part = (t: string) => refFmt.find((p) => p.type === t)?.value ?? "";
        const expectedHour = part("hour") === "24" ? "00" : part("hour");
        const expectedStr = `${part("day")}/${part("month")}/${part("year")} ${expectedHour}:${part("minute")}`;
        expect(res.formatted).toBe(expectedStr);

        // 2. Data ausente/inválida -> hasValidDate=false, sem lançar, mensagem mantém limite, tipo e 8º dia
        const invalidRes = formatTrialReleaseDate(invalidVal as string | null | undefined);
        expect(invalidRes.hasValidDate).toBe(false);
        expect(invalidRes.formatted).toBeNull();

        const limit = opType === "IA" ? 3 : 5;
        const parsed = parseTrialQuotaExceededBody(403, {
          code: "TRIAL_QUOTA_EXCEEDED",
          operationType: opType,
          limit,
          usedCount: limit,
          trialEndsAtUtc: invalidVal,
        });
        expect(parsed).not.toBeNull();

        const display = buildTrialQuotaDisplayMessage(parsed!);
        expect(display).toContain(String(limit));
        expect(display).toContain(opType);
        expect(display).toContain("8º dia");
        expect(display).not.toContain("Liberação prevista para");

        // 3. Req 2.4: classifyBlock nunca classifica TRIAL_QUOTA_EXCEEDED para abrir UpgradeModal
        expect(classifyBlock(403, "TRIAL_QUOTA_EXCEEDED")).toBe("none");
      }),
      { numRuns: 100 }
    );
  });
});
