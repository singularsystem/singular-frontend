"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  CheckoutEventItem,
  CheckoutPayloadResult,
} from "@/source/model/entities/admin/AdminAuditEventEntity";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

export interface CheckoutEventsTableProps {
  items: CheckoutEventItem[];
  isLoading: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  revealedPayloads: Record<string, CheckoutPayloadResult>;
  onRevealPayload: (id: string) => Promise<void> | void;
  onHidePayload: (id: string) => void;
  onReprocess: (id: string, reason: string) => Promise<boolean>;
}

export function CheckoutEventsTable({
  items,
  isLoading,
  isSubmitting,
  serverError,
  revealedPayloads,
  onRevealPayload,
  onHidePayload,
  onReprocess,
}: CheckoutEventsTableProps) {
  const [reprocessTarget, setReprocessTarget] = useState<CheckoutEventItem | null>(null);

  if (isLoading) {
    return (
      <div data-testid="checkout-table-skeleton" className="space-y-3 rounded-lg border border-border bg-card p-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="font-heading text-base font-semibold text-brand-navy">
          {ADMIN_TEXTS.checkoutEvents.emptyTitle}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ADMIN_TEXTS.checkoutEvents.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <Table data-testid="checkout-events-table">
          <TableHeader>
            <TableRow>
              <TableHead>Recebido em</TableHead>
              <TableHead>Gateway / Evento</TableHead>
              <TableHead>Pedido Externo</TableHead>
              <TableHead>Resultado / Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((ev) => {
              const revealed = revealedPayloads[ev.id];
              return (
                <React.Fragment key={ev.id}>
                  <TableRow>
                    <TableCell className="whitespace-nowrap text-xs">
                      {new Date(ev.receivedAtUtc).toLocaleString("pt-BR")}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-navy">{ev.gateway}</div>
                      <div className="text-xs text-muted-foreground">{ev.eventType}</div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{ev.externalOrderId}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline">{ev.result}</Badge>
                        <Badge
                          variant={
                            ev.processingStatus === "Failed"
                              ? "destructive"
                              : ev.processingStatus === "Succeeded"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {ev.processingStatus}
                        </Badge>
                      </div>
                      {ev.failureReason && (
                        <p className="mt-1 text-xs text-destructive">{ev.failureReason}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {revealed ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onHidePayload(ev.id)}
                          >
                            {ADMIN_TEXTS.checkoutEvents.hidePayloadButton}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void onRevealPayload(ev.id)}
                          >
                            {ADMIN_TEXTS.checkoutEvents.revealPayloadButton}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          className="bg-brand-orange text-white hover:bg-brand-orange-dark"
                          onClick={() => setReprocessTarget(ev)}
                        >
                          {ADMIN_TEXTS.checkoutEvents.reprocessButton}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {revealed && (
                    <TableRow>
                      <TableCell colSpan={5} className="bg-brand-ice p-4">
                        <p className="mb-1 text-xs font-semibold text-brand-navy">
                          Payload bruto (acesso auditado — piiRevealed:{" "}
                          {revealed.piiRevealed ? "sim" : "não"})
                        </p>
                        <pre className="max-h-60 overflow-auto rounded border border-border bg-card p-2 text-xs">
                          {revealed.payload}
                        </pre>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ConfirmActionDialog
        open={Boolean(reprocessTarget)}
        title={ADMIN_TEXTS.checkoutEvents.reprocessButton}
        targetTenant={reprocessTarget ? `${reprocessTarget.gateway} · ${reprocessTarget.externalOrderId}` : ""}
        effectDescription={ADMIN_TEXTS.checkoutEvents.reprocessEffect}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onConfirm={async (reason) => {
          if (!reprocessTarget) return;
          const ok = await onReprocess(reprocessTarget.id, reason);
          if (ok) {
            setReprocessTarget(null);
          }
        }}
        onClose={() => setReprocessTarget(null)}
      />
    </>
  );
}
