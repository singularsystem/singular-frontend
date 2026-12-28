"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarRange,
  FileText,
  Loader2,
  SlidersHorizontal,
  User,
  UserPlus,
} from "lucide-react";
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
import { cn } from "@/lib/utils";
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

const PLAN_SUMMARY_LABELS: Record<PaidPlanType, string> = {
  Standard: "Padrão: 5 alunos · sem subordinados",
  Golden: "Padrão: alunos ilimitados · sem subordinados",
  Empresa: "Padrão: alunos ilimitados · até 5 usuários",
};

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

function hasFieldError(invalidFields: string[], fieldName: string): boolean {
  const target = fieldName.toLowerCase();
  return invalidFields.some((f) => f.toLowerCase() === target);
}

function getQuotaBadgeLabel(value: string): string | null {
  if (value === "0") return ADMIN_TEXTS.createDialog.unlimitedBadge;
  if (value === "") return ADMIN_TEXTS.createDialog.planDefaultBadge;
  return null;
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

  const hasInvalidDateRange =
    startDate.length > 0 &&
    endDate.length > 0 &&
    new Date(endDate).getTime() <= new Date(startDate).getTime();

  const trimmedReasonLength = reason.trim().length;
  const reasonValid = isValidReason(reason);
  const reasonTooShort = reason.length > 0 && trimmedReasonLength < 10;
  const reasonTooLong = trimmedReasonLength > 500;

  const canSubmit =
    email.trim().length > 0 &&
    buyerName.trim().length > 0 &&
    startDate.length > 0 &&
    !hasInvalidDateRange &&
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

  const emailInvalid = hasFieldError(invalidFields, "email");
  const buyerNameInvalid = hasFieldError(invalidFields, "buyerName");
  const startDateInvalid = hasFieldError(invalidFields, "startDate");
  const endDateInvalid = hasInvalidDateRange || hasFieldError(invalidFields, "endDate");
  const quotaInvalid = hasFieldError(invalidFields, "quotaDocuments");
  const maxUsersInvalid = hasFieldError(invalidFields, "maxUsers");
  const reasonInvalid =
    reasonTooShort || reasonTooLong || hasFieldError(invalidFields, "reason");

  const quotaBadge = getQuotaBadgeLabel(quotaDocuments);
  const maxUsersBadge = getQuotaBadgeLabel(maxUsers);

  const errorInputClass = "border-destructive focus-visible:ring-destructive";

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden bg-card text-foreground font-sans">
        <DialogHeader className="px-6 py-5 border-b border-border bg-brand-ice/50 pr-12 text-left space-y-0">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-brand-navy text-white flex items-center justify-center">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-heading text-lg font-semibold text-brand-navy leading-tight">
                {ADMIN_TEXTS.createDialog.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-1">
                {ADMIN_TEXTS.createDialog.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Seção 1: Dados do titular */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                {ADMIN_TEXTS.createDialog.sections.owner}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="space-y-1.5">
                  <Label htmlFor="create-tenant-email">
                    {ADMIN_TEXTS.createDialog.emailLabel}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="create-tenant-email"
                    data-testid="create-tenant-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={ADMIN_TEXTS.createDialog.emailPlaceholder}
                    className={cn(emailInvalid && errorInputClass)}
                    aria-invalid={emailInvalid}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="create-tenant-name">
                    {ADMIN_TEXTS.createDialog.buyerNameLabel}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="create-tenant-name"
                    data-testid="create-tenant-name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder={ADMIN_TEXTS.createDialog.buyerNamePlaceholder}
                    className={cn(buyerNameInvalid && errorInputClass)}
                    aria-invalid={buyerNameInvalid}
                    required
                  />
                </div>
              </div>
            </section>

            {/* Seção 2: Plano e vigência */}
            <section className="space-y-3 border-t border-border pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
                {ADMIN_TEXTS.createDialog.sections.planAndPeriod}
              </h3>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="create-tenant-plan">
                    {ADMIN_TEXTS.createDialog.planLabel}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-ice text-brand-navy border border-border">
                    {PLAN_SUMMARY_LABELS[planType]}
                  </span>
                </div>
                <Select
                  value={planType}
                  onValueChange={(v) => handlePlanChange(v as PaidPlanType)}
                >
                  <SelectTrigger id="create-tenant-plan" data-testid="create-tenant-plan">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Golden">Golden</SelectItem>
                    <SelectItem value="Empresa">Empresa</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="space-y-1.5">
                  <Label htmlFor="create-tenant-start">
                    {ADMIN_TEXTS.createDialog.startDateLabel}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="create-tenant-start"
                    data-testid="create-tenant-start"
                    type="datetime-local"
                    value={startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className={cn(startDateInvalid && errorInputClass)}
                    aria-invalid={startDateInvalid}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="create-tenant-end">
                    {ADMIN_TEXTS.createDialog.endDateLabel}
                  </Label>
                  <Input
                    id="create-tenant-end"
                    data-testid="create-tenant-end"
                    type="datetime-local"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setEndDateManuallyEdited(true);
                    }}
                    className={cn(endDateInvalid && errorInputClass)}
                    aria-invalid={endDateInvalid}
                  />
                  {hasInvalidDateRange ? (
                    <p
                      data-testid="create-tenant-date-error"
                      className="text-xs text-destructive"
                    >
                      {ADMIN_TEXTS.createDialog.invalidDateRange}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {ADMIN_TEXTS.createDialog.endDateHint}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Seção 3: Cotas e limites */}
            <section className="space-y-3 border-t border-border pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {ADMIN_TEXTS.createDialog.sections.quotas}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 min-h-[20px]">
                    <Label htmlFor="create-tenant-quota">
                      {ADMIN_TEXTS.createDialog.quotaLabel}
                    </Label>
                    {quotaBadge && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-ice text-brand-navy border border-border">
                        {quotaBadge}
                      </span>
                    )}
                  </div>
                  <Input
                    id="create-tenant-quota"
                    type="number"
                    min={0}
                    value={quotaDocuments}
                    onChange={(e) => setQuotaDocuments(e.target.value)}
                    placeholder={ADMIN_TEXTS.createDialog.quotaPlaceholder}
                    className={cn(quotaInvalid && errorInputClass)}
                    aria-invalid={quotaInvalid}
                  />
                  <p className="text-xs text-muted-foreground">
                    {ADMIN_TEXTS.createDialog.quotaHint}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 min-h-[20px]">
                    <Label htmlFor="create-tenant-max-users">
                      {ADMIN_TEXTS.createDialog.maxUsersLabel}
                    </Label>
                    {maxUsersBadge && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-ice text-brand-navy border border-border">
                        {maxUsersBadge}
                      </span>
                    )}
                  </div>
                  <Input
                    id="create-tenant-max-users"
                    type="number"
                    min={0}
                    value={maxUsers}
                    onChange={(e) => setMaxUsers(e.target.value)}
                    placeholder={ADMIN_TEXTS.createDialog.quotaPlaceholder}
                    className={cn(maxUsersInvalid && errorInputClass)}
                    aria-invalid={maxUsersInvalid}
                  />
                  <p className="text-xs text-muted-foreground">
                    {ADMIN_TEXTS.createDialog.quotaHint}
                  </p>
                </div>
              </div>
            </section>

            {/* Seção 4: Justificativa para auditoria */}
            <section className="space-y-3 border-t border-border pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {ADMIN_TEXTS.createDialog.sections.audit}
              </h3>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="create-tenant-reason">
                    {ADMIN_TEXTS.createDialog.reasonLabel}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      reasonTooShort || reasonTooLong
                        ? "text-destructive"
                        : reasonValid
                          ? "text-brand-navy font-medium"
                          : "text-muted-foreground",
                    )}
                  >
                    {ADMIN_TEXTS.confirmDialog.reasonCounter(trimmedReasonLength)}
                  </span>
                </div>
                <Textarea
                  id="create-tenant-reason"
                  data-testid="create-tenant-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={ADMIN_TEXTS.confirmDialog.reasonPlaceholder}
                  rows={3}
                  className={cn("resize-none", reasonInvalid && errorInputClass)}
                  aria-invalid={reasonInvalid}
                />
                {reasonTooShort ? (
                  <p className="text-xs text-destructive">
                    {ADMIN_TEXTS.confirmDialog.reasonTooShort}
                  </p>
                ) : reasonTooLong ? (
                  <p className="text-xs text-destructive">
                    {ADMIN_TEXTS.confirmDialog.reasonTooLong}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {ADMIN_TEXTS.createDialog.reasonHint}
                  </p>
                )}
              </div>
            </section>

            {serverError && (
              <div
                data-testid="create-tenant-error"
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-medium">{serverError}</p>
                  {invalidFields.length > 0 && (
                    <p className="text-xs">
                      Campos inválidos: {invalidFields.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border bg-brand-ice/40 sm:space-x-0 gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {ADMIN_TEXTS.confirmDialog.cancelButton}
            </Button>
            <Button
              type="submit"
              data-testid="create-tenant-submit"
              disabled={!canSubmit}
              className="bg-brand-navy hover:bg-brand-navy-light text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  {ADMIN_TEXTS.common.loading}
                </>
              ) : (
                ADMIN_TEXTS.createDialog.submitButton
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
