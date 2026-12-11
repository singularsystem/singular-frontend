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
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import { isValidReason } from "@/source/view-model/admin/statusActions";

export interface ConfirmActionDialogProps {
  open: boolean;
  title: string;
  targetTenant: string;
  effectDescription: string;
  extraWarning?: string | null;
  showOptionalEndDate?: boolean;
  isSubmitting?: boolean;
  serverError?: string | null;
  onConfirm: (reason: string, newEndDate?: string | null) => Promise<void> | void;
  onClose: () => void;
}

export function ConfirmActionDialog({
  open,
  title,
  targetTenant,
  effectDescription,
  extraWarning,
  showOptionalEndDate = false,
  isSubmitting = false,
  serverError,
  onConfirm,
  onClose,
}: ConfirmActionDialogProps) {
  const [reason, setReason] = useState("");
  const [newEndDate, setNewEndDate] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setNewEndDate("");
    }
  }, [open]);

  const trimmedLength = reason.trim().length;
  const reasonValid = isValidReason(reason);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonValid || isSubmitting) return;
    await onConfirm(reason.trim(), newEndDate ? new Date(newEndDate).toISOString() : null);
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <DialogContent className="sm:max-w-lg bg-card text-foreground font-sans">
        <DialogHeader>
          <DialogTitle className="font-heading text-brand-navy">{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {ADMIN_TEXTS.confirmDialog.targetTenantLabel}:{" "}
            <span className="font-medium text-foreground">{targetTenant}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="rounded-md border border-border bg-brand-ice p-3 text-sm text-brand-navy">
            <p className="font-medium">{ADMIN_TEXTS.confirmDialog.effectLabel}</p>
            <p className="mt-1">{effectDescription}</p>
          </div>

          {extraWarning && (
            <div
              data-testid="confirm-dialog-extra-warning"
              className="rounded-md border border-brand-orange bg-brand-ice p-3 text-sm text-brand-navy"
            >
              {extraWarning}
            </div>
          )}

          {showOptionalEndDate && (
            <div className="space-y-1.5">
              <Label htmlFor="confirm-new-end-date">
                {ADMIN_TEXTS.confirmDialog.newEndDateLabel}
              </Label>
              <Input
                id="confirm-new-end-date"
                data-testid="confirm-new-end-date-input"
                type="datetime-local"
                value={newEndDate}
                onChange={(e) => setNewEndDate(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="confirm-action-reason">
                {ADMIN_TEXTS.confirmDialog.reasonLabel}
              </Label>
              <span className="text-xs text-muted-foreground">
                {ADMIN_TEXTS.confirmDialog.reasonCounter(trimmedLength)}
              </span>
            </div>
            <Textarea
              id="confirm-action-reason"
              data-testid="confirm-action-reason-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={ADMIN_TEXTS.confirmDialog.reasonPlaceholder}
              rows={3}
            />
            {reason.length > 0 && trimmedLength < 10 && (
              <p className="text-xs text-destructive">
                {ADMIN_TEXTS.confirmDialog.reasonTooShort}
              </p>
            )}
            {trimmedLength > 500 && (
              <p className="text-xs text-destructive">
                {ADMIN_TEXTS.confirmDialog.reasonTooLong}
              </p>
            )}
          </div>

          {serverError && (
            <p data-testid="confirm-dialog-error" className="text-sm text-destructive">
              {serverError}
            </p>
          )}

          <DialogFooter className="gap-2">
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
              data-testid="confirm-action-submit-button"
              disabled={!reasonValid || isSubmitting}
              className="bg-brand-orange hover:bg-brand-orange-dark text-white"
            >
              {isSubmitting ? ADMIN_TEXTS.common.loading : ADMIN_TEXTS.confirmDialog.confirmButton}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
