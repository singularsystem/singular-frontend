"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { PlanBlockEvent } from "@/source/model/entities/plan/BlockNoticeType";
import { PLAN_TEXTS } from "@/source/model/entities/plan/PlanTexts";
import { env } from "@/source/infrastructure/common/config/env";
import { useAuth } from "@/contexts/auth-context";
import {
  buildCheckoutUrl,
  validateCheckoutUrl,
  type CheckoutBlockReason,
} from "@/source/view-model/plan/buildCheckoutUrl";
import { saveCheckoutPending } from "@/source/view-model/plan/checkoutPendingStorage";

export interface UpgradeModalProps {
  open?: boolean;
  notice: PlanBlockEvent | null;
  onClose: () => void;
}

export function isValidHttpUrl(stringUrl?: string | null): boolean {
  return validateCheckoutUrl(stringUrl) !== null;
}

function useSafeAuth() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}

export function UpgradeModal({ open, notice, onClose }: UpgradeModalProps) {
  const auth = useSafeAuth();
  const isOpen = open !== undefined ? open : notice !== null;

  if (!notice) return null;

  const user = auth?.user ?? null;
  const currentPlan = user?.planType ?? "Standard";
  const currentPlanStatus = user?.planStatus ?? "Active";
  const userEmail =
    typeof user?.email === "string" && user.email.trim().length > 0
      ? user.email
      : null;

  const isRegularize =
    notice.type === "pastDue" ||
    notice.type === "suspended" ||
    notice.type === "cancelled" ||
    currentPlanStatus === "PastDue" ||
    currentPlanStatus === "Suspended";

  let title = "";
  let message = "";

  switch (notice.type) {
    case "quota":
      title = PLAN_TEXTS.modal.quota.title;
      message = notice.data
        ? PLAN_TEXTS.modal.quota.getMessage(notice.data.current, notice.data.max)
        : notice.message || "Você atingiu o limite de alunos do seu plano.";
      break;
    case "userLimit":
      title = PLAN_TEXTS.modal.userLimit.title;
      message = notice.data
        ? PLAN_TEXTS.modal.userLimit.getMessage(
            notice.data.current,
            notice.data.max
          )
        : notice.message || "Você atingiu o limite de usuários do seu plano.";
      break;
    case "featureUnavailable":
      title = PLAN_TEXTS.modal.featureUnavailable.title;
      message = PLAN_TEXTS.modal.featureUnavailable.message;
      break;
    case "pastDue":
      title = PLAN_TEXTS.modal.pastDue.title;
      message = PLAN_TEXTS.modal.pastDue.message;
      break;
    case "suspended":
      title = PLAN_TEXTS.modal.suspended.title;
      message = PLAN_TEXTS.modal.suspended.message;
      break;
    case "cancelled":
      title = PLAN_TEXTS.modal.cancelled.title;
      message = PLAN_TEXTS.modal.cancelled.message;
      break;
  }

  const motivoMap: Record<PlanBlockEvent["type"], CheckoutBlockReason> = {
    quota: "quota",
    featureUnavailable: "feature",
    userLimit: "userLimit",
    pastDue: "regularize-pastdue",
    suspended: "regularize-suspended",
    cancelled: "regularize-suspended",
  };

  const effectiveStatus =
    notice.type === "pastDue"
      ? "PastDue"
      : notice.type === "suspended" || notice.type === "cancelled"
        ? "Suspended"
        : currentPlanStatus;

  const selection = buildCheckoutUrl({
    planoAtual: currentPlan,
    motivoBloqueio: motivoMap[notice.type],
    estadoAssinatura: effectiveStatus,
    variaveis: env.getCheckoutVars(),
    emailConta: userEmail,
  });

  const showComparison = !isRegularize;
  const ctaText =
    isRegularize || selection.isRegularize
      ? PLAN_TEXTS.modal.cta.regularize
      : PLAN_TEXTS.modal.cta.upgrade;

  const handleCheckoutClick = () => {
    saveCheckoutPending({
      planType: currentPlan,
      planStatus: effectiveStatus,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent
        aria-labelledby="upgrade-modal-title"
        aria-describedby="upgrade-modal-description"
        className="max-w-xl"
      >
        <DialogHeader>
          <DialogTitle
            id="upgrade-modal-title"
            className="text-lg font-bold text-brand-navy"
          >
            {title}
          </DialogTitle>
          <DialogDescription
            id="upgrade-modal-description"
            className="text-sm text-foreground mt-2"
          >
            {message}
          </DialogDescription>
        </DialogHeader>

        {showComparison && (
          <div className="my-4 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-brand-ice border-b border-border text-brand-navy font-semibold">
                  <th className="p-2.5">Recurso</th>
                  <th className="p-2.5">Standard</th>
                  <th className="p-2.5">Golden</th>
                  <th className="p-2.5">Empresa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-2.5 font-medium text-foreground">
                    Estudo de Caso / PEI / PAEE
                  </td>
                  <td className="p-2.5 text-muted-foreground">
                    {PLAN_TEXTS.comparison.standardCaseQuota}
                  </td>
                  <td className="p-2.5 text-muted-foreground">Ilimitado</td>
                  <td className="p-2.5 text-muted-foreground">Ilimitado</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-foreground">
                    Relatório Biopsicossocial
                  </td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-foreground font-semibold">Sim</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-foreground">
                    Multi-usuário
                  </td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-foreground font-semibold">Sim</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-foreground">
                    Psicólogo e Psicopedagogo
                  </td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-muted-foreground">Não</td>
                  <td className="p-2.5 text-foreground font-semibold">Sim</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selection.url && (
          <div className="rounded-lg border border-brand-orange/40 bg-brand-ice p-3 text-xs text-brand-navy space-y-1.5">
            {userEmail ? (
              <p>
                Conta logada:{" "}
                <strong className="break-all" data-testid="upgrade-modal-email">
                  {userEmail}
                </strong>
                . Utilize exatamente este mesmo e-mail no checkout do Kiwify
                para que o plano seja aplicado à sua conta.
              </p>
            ) : (
              <p>
                Utilize o mesmo e-mail da sua conta no checkout do Kiwify para
                que o plano seja aplicado corretamente à sua assinatura.
              </p>
            )}

            {selection.needsNewSubscriptionWarning && (
              <p
                className="text-amber-900 font-medium pt-1 border-t border-brand-orange/30"
                data-testid="pastdue-new-subscription-warning"
              >
                Atenção: a compra pelo checkout cria uma nova assinatura. Caso
                você já possua uma assinatura em atraso, entre em contato com o
                suporte antes de finalizar o pagamento.
              </p>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0 mt-4 flex flex-col sm:flex-row items-center justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="mr-2"
          >
            Fechar
          </Button>

          {selection.url ? (
            <a
              href={selection.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleCheckoutClick}
              className="inline-flex items-center justify-center rounded-md font-medium px-4 py-2 text-sm bg-brand-orange text-brand-navy hover:bg-brand-orange-dark transition-colors shadow-sm"
            >
              {ctaText}
            </a>
          ) : (
            <span className="text-xs text-muted-foreground">
              {PLAN_TEXTS.modal.cta.unavailable}
            </span>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
