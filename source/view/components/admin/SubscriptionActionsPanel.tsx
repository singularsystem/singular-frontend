"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  AdminTenantEntity,
  PaidPlanType,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type { AvailableStatusActions } from "@/source/model/entities/admin/SubscriptionTransitionMatrix";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

export interface SubscriptionActionsPanelProps {
  tenant: AdminTenantEntity;
  availableActions: AvailableStatusActions;
  isSubmitting: boolean;
  serverError: string | null;
  onBeginIntent: () => void;
  onClearIntent: () => void;
  onChangePlan: (plan: PaidPlanType, quota: number | null, maxUsers: number | null, reason: string) => Promise<boolean>;
  onChangeQuota: (quota: number, maxUsers: number, reason: string) => Promise<boolean>;
  onExtend: (newEndDateIso: string, reason: string) => Promise<boolean>;
  onSuspend: (reason: string) => Promise<boolean>;
  onReactivate: (reason: string, newEndDateIso?: string | null) => Promise<boolean>;
  onCancel: (reason: string) => Promise<boolean>;
}

type PendingAction =
  | { kind: "changePlan"; plan: PaidPlanType; quota: number | null; maxUsers: number | null }
  | { kind: "changeQuota"; quota: number; maxUsers: number }
  | { kind: "extend"; newEndDateIso: string }
  | { kind: "suspend" }
  | { kind: "reactivate" }
  | { kind: "cancel" }
  | null;

export function SubscriptionActionsPanel({
  tenant,
  availableActions,
  isSubmitting,
  serverError,
  onBeginIntent,
  onClearIntent,
  onChangePlan,
  onChangeQuota,
  onExtend,
  onSuspend,
  onReactivate,
  onCancel,
}: SubscriptionActionsPanelProps) {
  const [selectedPlan, setSelectedPlan] = useState<PaidPlanType>(
    tenant.planType === "Publico" ? "Standard" : tenant.planType,
  );
  const [quotaInput, setQuotaInput] = useState(String(tenant.quotaDocuments));
  const [maxUsersInput, setMaxUsersInput] = useState(String(tenant.maxUsers));
  const [extendDate, setExtendDate] = useState("");
  const [pending, setPending] = useState<PendingAction>(null);

  useEffect(() => {
    setSelectedPlan(tenant.planType === "Publico" ? "Standard" : tenant.planType);
    setQuotaInput(String(tenant.quotaDocuments));
    setMaxUsersInput(String(tenant.maxUsers));
  }, [tenant.planType, tenant.quotaDocuments, tenant.maxUsers]);

  const openDialog = (action: PendingAction) => {
    onBeginIntent();
    setPending(action);
  };

  const closeDialog = () => {
    setPending(null);
    onClearIntent();
  };

  const handleConfirm = async (reason: string, newEndDate?: string | null) => {
    if (!pending) return;
    let ok = false;
    switch (pending.kind) {
      case "changePlan":
        ok = await onChangePlan(pending.plan, pending.quota, pending.maxUsers, reason);
        break;
      case "changeQuota":
        ok = await onChangeQuota(pending.quota, pending.maxUsers, reason);
        break;
      case "extend":
        ok = await onExtend(pending.newEndDateIso, reason);
        break;
      case "suspend":
        ok = await onSuspend(reason);
        break;
      case "reactivate":
        ok = await onReactivate(reason, newEndDate);
        break;
      case "cancel":
        ok = await onCancel(reason);
        break;
    }
    if (ok) {
      closeDialog();
    }
  };

  const getDialogMeta = (): {
    title: string;
    effect: string;
    warning?: string | null;
  } => {
    if (!pending) return { title: "", effect: "" };
    switch (pending.kind) {
      case "changePlan":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.changePlan,
          effect: `Alterar plano de ${tenant.planType} para ${pending.plan}.`,
          warning:
            tenant.planType === "Empresa" &&
            (pending.plan === "Standard" || pending.plan === "Golden") &&
            tenant.userCount > 0
              ? ADMIN_TEXTS.tenantDetail.subordinatesDowngradeWarning
              : null,
        };
      case "changeQuota":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.changeQuota,
          effect: `Definir cota de alunos para ${pending.quota} e limite de usuários para ${pending.maxUsers}.`,
        };
      case "extend":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.extend,
          effect: `Estender vigência até ${new Date(pending.newEndDateIso).toLocaleString("pt-BR")} sem alterar o status atual.`,
        };
      case "suspend":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.suspend,
          effect: `Alterar status da assinatura para ${ADMIN_TEXTS.subscriptionStatus.Suspended}, bloqueando acessos do tenant.`,
        };
      case "reactivate":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.reactivate,
          effect: `Alterar status da assinatura para ${ADMIN_TEXTS.subscriptionStatus.Active} e liberar acessos do tenant.`,
        };
      case "cancel":
        return {
          title: ADMIN_TEXTS.tenantDetail.actions.cancel,
          effect: `Alterar status da assinatura para ${ADMIN_TEXTS.subscriptionStatus.Cancelled} (estado final irreversível neste painel).`,
        };
    }
  };

  const meta = getDialogMeta();

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="font-heading text-lg text-brand-navy">
          {ADMIN_TEXTS.tenantDetail.actionsSection}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {tenant.status === "Cancelled" && (
          <p className="rounded-md border border-destructive bg-background p-3 text-sm text-destructive">
            {ADMIN_TEXTS.tenantDetail.cancelledNotice}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {/* Trocar Plano */}
          <div className="space-y-2 rounded-md border border-border p-3">
            <Label>{ADMIN_TEXTS.tenantDetail.actions.changePlan}</Label>
            <Select
              value={selectedPlan}
              onValueChange={(v) => setSelectedPlan(v as PaidPlanType)}
              disabled={!availableActions.canChangePlan}
            >
              <SelectTrigger data-testid="change-plan-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="Golden">Golden</SelectItem>
                <SelectItem value="Empresa">Empresa</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              data-testid="open-change-plan-button"
              disabled={!availableActions.canChangePlan || selectedPlan === tenant.planType}
              onClick={() =>
                openDialog({
                  kind: "changePlan",
                  plan: selectedPlan,
                  quota: null,
                  maxUsers: null,
                })
              }
              className="w-full bg-brand-navy hover:bg-brand-navy-light text-white"
            >
              {ADMIN_TEXTS.tenantDetail.actions.changePlan}
            </Button>
          </div>

          {/* Alterar Cota */}
          <div className="space-y-2 rounded-md border border-border p-3">
            <p className="text-sm font-medium leading-none">
              {ADMIN_TEXTS.tenantDetail.actions.changeQuota}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="quota-input" className="text-xs text-muted-foreground">
                  Cota de alunos (0 = ilim.)
                </Label>
                <Input
                  id="quota-input"
                  data-testid="quota-documents-input"
                  type="number"
                  min={0}
                  value={quotaInput}
                  onChange={(e) => setQuotaInput(e.target.value)}
                  disabled={!availableActions.canChangeQuota}
                  aria-label="Cota de alunos"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="max-users-input" className="text-xs text-muted-foreground">
                  Limite de usuários (0 = ilim.)
                </Label>
                <Input
                  id="max-users-input"
                  data-testid="max-users-input"
                  type="number"
                  min={0}
                  value={maxUsersInput}
                  onChange={(e) => setMaxUsersInput(e.target.value)}
                  disabled={!availableActions.canChangeQuota}
                  aria-label="Limite de usuários"
                />
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              data-testid="open-change-quota-button"
              disabled={!availableActions.canChangeQuota}
              onClick={() =>
                openDialog({
                  kind: "changeQuota",
                  quota: Number(quotaInput),
                  maxUsers: Number(maxUsersInput),
                })
              }
              className="w-full bg-brand-navy hover:bg-brand-navy-light text-white"
            >
              {ADMIN_TEXTS.tenantDetail.actions.changeQuota}
            </Button>
          </div>

          {/* Estender Vigência */}
          <div className="space-y-2 rounded-md border border-border p-3">
            <Label htmlFor="extend-date-input">{ADMIN_TEXTS.tenantDetail.actions.extend}</Label>
            <Input
              id="extend-date-input"
              data-testid="extend-end-date-input"
              type="datetime-local"
              value={extendDate}
              onChange={(e) => setExtendDate(e.target.value)}
              disabled={!availableActions.canExtend}
            />
            <Button
              type="button"
              size="sm"
              data-testid="open-extend-button"
              disabled={!availableActions.canExtend || !extendDate}
              onClick={() =>
                openDialog({
                  kind: "extend",
                  newEndDateIso: new Date(extendDate).toISOString(),
                })
              }
              className="w-full bg-brand-navy hover:bg-brand-navy-light text-white"
            >
              {ADMIN_TEXTS.tenantDetail.actions.extend}
            </Button>
          </div>
        </div>

        {/* Transições de Status */}
        <div className="flex flex-wrap gap-3">
          {availableActions.canSuspend && (
            <Button
              type="button"
              variant="outline"
              data-testid="open-suspend-button"
              onClick={() => openDialog({ kind: "suspend" })}
              className="border-brand-orange text-brand-link hover:bg-brand-ice"
            >
              {ADMIN_TEXTS.tenantDetail.actions.suspend}
            </Button>
          )}
          {availableActions.canReactivate && (
            <Button
              type="button"
              data-testid="open-reactivate-button"
              onClick={() => openDialog({ kind: "reactivate" })}
              className="bg-brand-orange hover:bg-brand-orange-dark text-white"
            >
              {ADMIN_TEXTS.tenantDetail.actions.reactivate}
            </Button>
          )}
          {availableActions.canCancel && (
            <Button
              type="button"
              variant="destructive"
              data-testid="open-cancel-button"
              onClick={() => openDialog({ kind: "cancel" })}
            >
              {ADMIN_TEXTS.tenantDetail.actions.cancel}
            </Button>
          )}
        </div>

        <ConfirmActionDialog
          open={pending !== null}
          title={meta.title}
          targetTenant={tenant.ownerEmail || tenant.tenantId}
          effectDescription={meta.effect}
          extraWarning={meta.warning}
          showOptionalEndDate={pending?.kind === "reactivate"}
          isSubmitting={isSubmitting}
          serverError={serverError}
          onConfirm={handleConfirm}
          onClose={closeDialog}
        />
      </CardContent>
    </Card>
  );
}
