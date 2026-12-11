"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  CreateTenantInput,
  PaidPlanType,
} from "@/source/model/entities/admin/AdminTenantEntity";
import { getQuotaDefaults } from "@/source/view-model/admin/quotaDefaults";
import { isValidReason } from "@/source/view-model/admin/statusActions";

export interface CreateTenantDialogProps {
  open: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  invalidFields: string[];
  onSubmit: (input: CreateTenantInput) => Promise<boolean>;
  onClose: () => void;
}

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function addDaysToLocalInput(localValue: string, days: number): string {
  const base = localValue ? new Date(localValue) : new Date();
  if (Number.isNaN(base.getTime())) return "";
  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  return toLocalDateTimeInput(next);
}

export function CreateTenantDialog({
  open,
  isSubmitting,
  serverError,
  invalidFields,
  onSubmit,
  onClose,
}: CreateTenantDialogProps) {
  const [email, setEmail] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [planType, setPlanType] = useState<PaidPlanType>("Standard");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endDateManuallyEdited, setEndDateManuallyEdited] = useState(false);
  const [quotaDocuments, setQuotaDocuments] = useState<string>("");
  const [maxUsers, setMaxUsers] = useState<string>("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) {
      const initialStart = toLocalDateTimeInput(new Date());
      setEmail("");
      setBuyerName("");
      setPlanType("Standard");
      setStartDate(initialStart);
      setEndDate(addDaysToLocalInput(initialStart, 30));
      setEndDateManuallyEdited(false);
      const defaults = getQuotaDefaults("Standard");
      setQuotaDocuments(String(defaults.quotaDocuments));
      setMaxUsers(String(defaults.maxUsers));
      setReason("");
    }
  }, [open]);

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    if (!endDateManuallyEdited) {
      setEndDate(addDaysToLocalInput(nextStart, 30));
    }
  };

  const handlePlanChange = (nextPlan: PaidPlanType) => {
    setPlanType(nextPlan);
    const defaults = getQuotaDefaults(nextPlan);
    setQuotaDocuments(String(defaults.quotaDocuments));
    setMaxUsers(String(defaults.maxUsers));
  };

  const reasonValid = isValidReason(reason);
  const canSubmit =
    email.trim().length > 0 &&
    buyerName.trim().length > 0 &&
    startDate.length > 0 &&
    reasonValid &&
    !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const resolvedEndIso = endDate
      ? new Date(endDate).toISOString()
      : new Date(new Date(startDate).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const ok = await onSubmit({
      email: email.trim(),
      buyerName: buyerName.trim(),
      planType,
      startDate: new Date(startDate).toISOString(),
      endDate: resolvedEndIso,
      quotaDocuments: quotaDocuments === "" ? null : Number(quotaDocuments),
      maxUsers: maxUsers === "" ? null : Number(maxUsers),
      reason: reason.trim(),
    });
    if (ok) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="sm:max-w-lg bg-card text-foreground font-sans">
        <DialogHeader>
          <DialogTitle className="font-heading text-brand-navy">
            {ADMIN_TEXTS.createDialog.title}
          </DialogTitle>
          <DialogDescription>
            {ADMIN_TEXTS.createDialog.description}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="create-tenant-email">{ADMIN_TEXTS.createDialog.emailLabel}</Label>
              <Input
                id="create-tenant-email"
                data-testid="create-tenant-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-tenant-name">{ADMIN_TEXTS.createDialog.buyerNameLabel}</Label>
              <Input
                id="create-tenant-name"
                data-testid="create-tenant-name"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>{ADMIN_TEXTS.createDialog.planLabel}</Label>
              <Select value={planType} onValueChange={(v) => handlePlanChange(v as PaidPlanType)}>
                <SelectTrigger data-testid="create-tenant-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Golden">Golden</SelectItem>
                  <SelectItem value="Empresa">Empresa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-tenant-start">{ADMIN_TEXTS.createDialog.startDateLabel}</Label>
              <Input
                id="create-tenant-start"
                type="datetime-local"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-tenant-end">{ADMIN_TEXTS.createDialog.endDateLabel}</Label>
              <Input
                id="create-tenant-end"
                type="datetime-local"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setEndDateManuallyEdited(true);
                }}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="create-tenant-quota">{ADMIN_TEXTS.createDialog.quotaLabel}</Label>
              <Input
                id="create-tenant-quota"
                type="number"
                min={0}
                value={quotaDocuments}
                onChange={(e) => setQuotaDocuments(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="create-tenant-max-users">{ADMIN_TEXTS.createDialog.maxUsersLabel}</Label>
              <Input
                id="create-tenant-max-users"
                type="number"
                min={0}
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="create-tenant-reason">{ADMIN_TEXTS.confirmDialog.reasonLabel}</Label>
              <span className="text-xs text-muted-foreground">
                {ADMIN_TEXTS.confirmDialog.reasonCounter(reason.trim().length)}
              </span>
            </div>
            <Textarea
              id="create-tenant-reason"
              data-testid="create-tenant-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={ADMIN_TEXTS.confirmDialog.reasonPlaceholder}
              rows={3}
            />
          </div>

          {serverError && (
            <div data-testid="create-tenant-error" className="text-sm text-destructive">
              <p>{serverError}</p>
              {invalidFields.length > 0 && (
                <p className="text-xs">Campos inválidos: {invalidFields.join(", ")}</p>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              {ADMIN_TEXTS.confirmDialog.cancelButton}
            </Button>
            <Button
              type="submit"
              data-testid="create-tenant-submit"
              disabled={!canSubmit}
              className="bg-brand-orange hover:bg-brand-orange-dark text-white"
            >
              {isSubmitting ? ADMIN_TEXTS.common.loading : ADMIN_TEXTS.createDialog.submitButton}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
