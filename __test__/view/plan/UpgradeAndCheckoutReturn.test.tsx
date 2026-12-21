import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

let mockAuth: any = {
  token: "jwt-token",
  user: {
    id: "u1",
    email: "Prof.Maria@Singular.com.br",
    planType: "Standard",
    planStatus: "Active",
  },
  fetchUser: jest.fn().mockResolvedValue(true),
  logout: jest.fn(),
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuth,
}));

const mockFetchMeStatus = jest.fn();

jest.mock("@/source/infrastructure/first-access/FirstAccessRepositoryImpl", () => ({
  firstAccessRepository: {
    fetchMeStatus: (...args: any[]) => mockFetchMeStatus(...args),
  },
}));

import { env } from "@/source/infrastructure/common/config/env";
import { UpgradeModal } from "@/source/view/components/plan/UpgradeModal";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import {
  CHECKOUT_PENDING_STORAGE_KEY,
  CHECKOUT_PENDING_TTL_MS,
  readCheckoutPending,
  saveCheckoutPending,
} from "@/source/view-model/plan/checkoutPendingStorage";
import CheckoutRetornoPage from "@/app/checkout/retorno/page";

describe("UpgradeModal e Pagina_Retorno_Checkout (Task 12.11)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
    env.resetOverrides();
    mockAuth = {
      token: "jwt-token",
      user: {
        id: "u1",
        email: "Prof.Maria@Singular.com.br",
        planType: "Standard",
        planStatus: "Active",
      },
      fetchUser: jest.fn().mockResolvedValue(true),
      logout: jest.fn(),
    };
  });

  afterEach(() => {
    env.resetOverrides();
  });

  describe("UpgradeModal", () => {
    it("shows full case-preserved email, opens checkout in new tab with noopener noreferrer, and saves pending record", () => {
      env.checkoutUrlGolden = "https://payfast.greenn.com.br/golden-prod";
      const onClose = jest.fn();

      render(
        <UpgradeModal
          open={true}
          notice={{
            type: "quota",
            status: 402,
            errorCode: "PLAN_QUOTA_EXCEEDED",
            data: { current: 5, max: 5 },
          }}
          onClose={onClose}
        />
      );

      expect(screen.getByTestId("upgrade-modal-email").textContent).toBe(
        "Prof.Maria@Singular.com.br"
      );
      expect((document.body.textContent ?? "").toLowerCase()).not.toContain("kiwify");

      const link = document.body.querySelector("a")!;
      expect(link).toBeTruthy();
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(link.getAttribute("href")).toBe(
        "https://payfast.greenn.com.br/golden-prod?email=Prof.Maria%40Singular.com.br"
      );

      fireEvent.click(link);
      const pending = readCheckoutPending();
      expect(pending?.planType).toBe("Standard");
      expect(pending?.planStatus).toBe("Active");
      expect(onClose).not.toHaveBeenCalled();
    });

    it("handles Regularize with and without NEXT_PUBLIC_BILLING_URL (RA3 warning only on PastDue)", () => {
      env.checkoutUrlStandard = "https://payfast.greenn.com.br/standard-prod";
      env.billingUrl = "https://billing.singularsystem.com.br/pay";

      const { unmount } = render(
        <UpgradeModal
          open={true}
          notice={{
            type: "pastDue",
            status: 403,
            errorCode: "SUBSCRIPTION_PASTDUE",
          }}
          onClose={() => {}}
        />
      );

      expect(
        document.body.querySelector("a")?.getAttribute("href")
      ).toContain("billing.singularsystem.com.br");
      expect(
        screen.queryByTestId("pastdue-new-subscription-warning")
      ).toBeNull();
      unmount();

      // Sem NEXT_PUBLIC_BILLING_URL: mostra aviso RA3
      env.billingUrl = "";
      render(
        <UpgradeModal
          open={true}
          notice={{
            type: "pastDue",
            status: 403,
            errorCode: "SUBSCRIPTION_PASTDUE",
          }}
          onClose={() => {}}
        />
      );

      expect(
        document.body.querySelector("a")?.getAttribute("href")
      ).toContain("payfast.greenn.com.br/standard-prod");
      expect(
        screen.getByTestId("pastdue-new-subscription-warning")
      ).toBeTruthy();
    });

    it("omits checkout button and shows contact message when target product is none (Empresa)", () => {
      mockAuth.user.planType = "Empresa";
      env.checkoutUrlEmpresa = "https://payfast.greenn.com.br/empresa";

      render(
        <UpgradeModal
          open={true}
          notice={{
            type: "userLimit",
            status: 402,
            errorCode: "USER_LIMIT_EXCEEDED",
            data: { current: 5, max: 5 },
          }}
          onClose={() => {}}
        />
      );

      expect(document.body.querySelector("a")).toBeNull();
      expect(screen.getByText(PLAN_TEXTS.modal.cta.unavailable)).toBeTruthy();
      expect(screen.getByRole("button", { name: "Fechar" })).toBeTruthy();
    });
  });

  describe("CheckoutRetornoPage", () => {
    it("detects plan change, clears pending record, refreshes auth, and shows new plan", async () => {
      saveCheckoutPending({ planType: "Standard", planStatus: "Active" });
      mockFetchMeStatus.mockResolvedValue({
        ok: true,
        status: 200,
        planType: "Golden",
        planStatus: "Active",
      });

      render(<CheckoutRetornoPage />);

      await waitFor(() => {
        expect(screen.getByText("Plano Golden")).toBeTruthy();
      });
      expect(window.localStorage.getItem(CHECKOUT_PENDING_STORAGE_KEY)).toBeNull();
      expect(mockAuth.fetchUser).toHaveBeenCalledWith("jwt-token");
    });

    it("exhausts 12 attempts, shows Verificar novamente, and resets counter on click", async () => {
      jest.useFakeTimers();
      saveCheckoutPending({ planType: "Standard", planStatus: "Active" });
      mockFetchMeStatus.mockResolvedValue({
        ok: true,
        status: 200,
        planType: "Standard",
        planStatus: "Active",
      });

      render(<CheckoutRetornoPage />);

      for (let i = 0; i < 12; i++) {
        await act(async () => {
          jest.advanceTimersByTime(5000);
          await Promise.resolve();
        });
      }

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Verificar novamente/i })
        ).toBeTruthy();
      });
      // Registro permanece gravado até mudança ou vencimento
      expect(
        window.localStorage.getItem(CHECKOUT_PENDING_STORAGE_KEY)
      ).not.toBeNull();

      // Clica Verificar novamente e na nova tentativa o plano muda
      mockFetchMeStatus.mockResolvedValue({
        ok: true,
        status: 200,
        planType: "Golden",
        planStatus: "Active",
      });
      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: /Verificar novamente/i })
        );
        await Promise.resolve();
      });

      await waitFor(() => {
        expect(screen.getByText("Plano Golden")).toBeTruthy();
      });
      jest.useRealTimers();
    });

    it("discards expired record and performs single fetchUser for current plan (including Suspended user)", async () => {
      mockAuth.user.planStatus = "Suspended";
      saveCheckoutPending({
        planType: "Standard",
        planStatus: "Suspended",
        startedAt: Date.now() - CHECKOUT_PENDING_TTL_MS - 60_000,
      });
      mockFetchMeStatus.mockResolvedValue({
        ok: true,
        status: 200,
        planType: "Standard",
        planStatus: "Suspended",
      });

      render(<CheckoutRetornoPage />);

      await waitFor(() => {
        expect(screen.getByText("Status da sua assinatura")).toBeTruthy();
      });
      expect(window.localStorage.getItem(CHECKOUT_PENDING_STORAGE_KEY)).toBeNull();
      expect(mockAuth.fetchUser).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Plano Standard")).toBeTruthy();
    });
  });
});
