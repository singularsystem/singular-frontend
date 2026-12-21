import fc from "fast-check";
import {
  buildSupportMailto,
  formatSubscriptionDate,
  getSubscriptionInfo,
  REFUND_URL,
  SUPPORT_EMAIL,
} from "@/source/view-model/plan/subscriptionInfo";

describe("subscriptionInfo", () => {
  describe("getSubscriptionInfo", () => {
    it.each(["Standard", "Golden", "Empresa"])("%s é plano privado e fica visível", (planType) => {
      const info = getSubscriptionInfo({ planType, planStatus: "Active", planEndDate: "2027-01-10T12:00:00Z" });
      expect(info.visible).toBe(true);
      expect(info.planLabel).toBe(planType);
    });

    it.each([undefined, null, "", "Publico", "Outro"])("plano %p não exibe a seção", (planType) => {
      expect(getSubscriptionInfo({ planType, planStatus: "Active" }).visible).toBe(false);
    });

    it.each([
      ["Active", "Ativa", "success"],
      ["PastDue", "Pagamento em atraso", "warning"],
      ["Suspended", "Suspensa", "danger"],
      ["Cancelled", "Cancelada", "danger"],
    ])("status %s vira '%s' (%s)", (planStatus, label, tone) => {
      const info = getSubscriptionInfo({ planType: "Standard", planStatus, planEndDate: "2027-01-10T12:00:00Z" });
      expect(info.statusLabel).toBe(label);
      expect(info.statusTone).toBe(tone);
    });

    it("status desconhecido ou ausente vira 'Indisponível' neutro, sem lançar erro", () => {
      for (const planStatus of [undefined, null, "", "Xyz"]) {
        const info = getSubscriptionInfo({ planType: "Standard", planStatus });
        expect(info.statusLabel).toBe("Indisponível");
        expect(info.statusTone).toBe("neutral");
      }
    });

    it("assinatura ativa mostra 'Próxima renovação'", () => {
      const info = getSubscriptionInfo({ planType: "Golden", planStatus: "Active", planEndDate: "2027-03-05T03:00:00Z" });
      expect(info.dateLabel).toBe("Próxima renovação");
      expect(info.dateValue).toBe("05/03/2027");
    });

    it.each(["PastDue", "Suspended", "Cancelled"])("status %s mostra 'Acesso até'", (planStatus) => {
      const info = getSubscriptionInfo({ planType: "Golden", planStatus, planEndDate: "2027-03-05T03:00:00Z" });
      expect(info.dateLabel).toBe("Acesso até");
    });

    it("sem data ou com data inválida, omite a linha de data", () => {
      for (const planEndDate of [undefined, null, "", "não é data"]) {
        const info = getSubscriptionInfo({ planType: "Standard", planStatus: "Active", planEndDate });
        expect(info.dateLabel).toBeNull();
        expect(info.dateValue).toBeNull();
      }
    });
  });

  describe("formatSubscriptionDate", () => {
    it("formata como dd/MM/yyyy em UTC", () => {
      expect(formatSubscriptionDate("2027-01-09T00:00:00Z")).toBe("09/01/2027");
      expect(formatSubscriptionDate("2027-12-31T23:59:59Z")).toBe("31/12/2027");
    });

    it("nunca lança e devolve null ou dd/MM/yyyy para qualquer texto", () => {
      fc.assert(
        fc.property(fc.string(), (value) => {
          const out = formatSubscriptionDate(value);
          expect(out === null || /^\d{2}\/\d{2}\/\d{4}$/.test(out)).toBe(true);
        }),
        { numRuns: 200 }
      );
    });

    it("datas ISO válidas sempre geram dd/MM/yyyy", () => {
      fc.assert(
        fc.property(fc.date({ min: new Date("2020-01-01"), max: new Date("2100-01-01"), noInvalidDate: true }), (d) => {
          expect(formatSubscriptionDate(d.toISOString())).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
        }),
        { numRuns: 200 }
      );
    });
  });

  describe("links de ação", () => {
    it("o reembolso aponta para o destino definido para a Greenn (mailto de suporte enquanto não há página do comprador) e não referencia a Kiwify", () => {
      expect(REFUND_URL).not.toContain("kiwify");
      expect(REFUND_URL.startsWith(`mailto:${SUPPORT_EMAIL}?subject=`) || REFUND_URL.startsWith("https://")).toBe(true);
      expect(REFUND_URL).toContain(SUPPORT_EMAIL);
    });

    it("o mailto usa o e-mail de suporte, tem assunto e não leva dados do usuário", () => {
      const link = buildSupportMailto();
      expect(link.startsWith(`mailto:${SUPPORT_EMAIL}?subject=`)).toBe(true);
      expect(link).not.toContain("@gmail.com&");
    });
  });
});
