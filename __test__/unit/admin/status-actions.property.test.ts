import * as fc from "fast-check";
import { getAvailableStatusActions } from "@/source/view-model/admin/statusActions";
import { SUBSCRIPTION_TRANSITION_MATRIX } from "@/source/model/entities/admin/SubscriptionTransitionMatrix";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

// Feature: modulo-5-painel-admin-plataforma, Property 15: A função pura de ações de status no frontend espelha a Matriz_Transicoes
// Validates: Requirements 16.11
describe("Feature: modulo-5-painel-admin-plataforma, Property 15: Ações disponíveis espelham a Matriz_Transicoes", () => {
  const PLAN_TYPES: PlanType[] = ["Standard", "Golden", "Empresa", "Publico"];
  const STATUSES: SubscriptionStatus[] = ["Active", "PastDue", "Suspended", "Cancelled"];

  test("para qualquer combinação de plano, status e existência de assinatura, ações espelham a Matriz_Transicoes", () => {
    fc.assert(
      fc.property(
        fc.constantFrom<PlanType>(...PLAN_TYPES),
        fc.constantFrom<SubscriptionStatus>(...STATUSES),
        fc.boolean(),
        (planType, status, hasCurrentSubscription) => {
          const actions = getAvailableStatusActions(planType, status, hasCurrentSubscription);

          if (!hasCurrentSubscription || status === "Cancelled") {
            expect(actions).toEqual({
              canChangePlan: false,
              canChangeQuota: false,
              canExtend: false,
              canSuspend: false,
              canReactivate: false,
              canCancel: false,
            });
            return;
          }

          const allowed = SUBSCRIPTION_TRANSITION_MATRIX[status];
          expect(actions.canChangePlan).toBe(true);
          expect(actions.canChangeQuota).toBe(true);
          expect(actions.canExtend).toBe(true);
          expect(actions.canSuspend).toBe(allowed.includes("suspend"));
          expect(actions.canReactivate).toBe(allowed.includes("reactivate"));
          expect(actions.canCancel).toBe(allowed.includes("cancel"));
        },
      ),
      { numRuns: 100 },
    );
  });
});
