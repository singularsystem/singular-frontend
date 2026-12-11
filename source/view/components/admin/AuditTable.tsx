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
import type { AdminAuditEventEntity } from "@/source/model/entities/admin/AdminAuditEventEntity";

export interface AuditTableProps {
  items: AdminAuditEventEntity[];
  isLoading: boolean;
}

export function AuditTable({ items, isLoading }: AuditTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div data-testid="audit-table-skeleton" className="space-y-3 rounded-lg border border-border bg-card p-4">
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
          {ADMIN_TEXTS.audit.emptyTitle}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ADMIN_TEXTS.audit.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <Table data-testid="audit-table">
        <TableHeader>
          <TableRow>
            <TableHead>Data (UTC / Local)</TableHead>
            <TableHead>Ação</TableHead>
            <TableHead>Ator</TableHead>
            <TableHead>Tenant</TableHead>
            <TableHead>Motivo</TableHead>
            <TableHead className="text-right">Estado Antes / Depois</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((ev) => {
            const expanded = expandedId === ev.id;
            return (
              <React.Fragment key={ev.id}>
                <TableRow>
                  <TableCell className="whitespace-nowrap text-xs">
                    {new Date(ev.occurredAtUtc).toLocaleString("pt-BR")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{ev.action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>{ev.actorEmail || "—"}</div>
                    <div className="font-mono text-muted-foreground">{ev.actorUserId}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{ev.tenantId}</TableCell>
                  <TableCell className="max-w-xs text-sm">{ev.reason}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setExpandedId(expanded ? null : ev.id)}
                    >
                      {expanded ? "Ocultar JSON" : "Ver JSON"}
                    </Button>
                  </TableCell>
                </TableRow>
                {expanded && (
                  <TableRow>
                    <TableCell colSpan={6} className="bg-brand-ice p-4">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <p className="mb-1 text-xs font-semibold text-brand-navy">Antes</p>
                          <pre className="max-h-56 overflow-auto rounded border border-border bg-card p-2 text-xs">
                            {ev.beforeJson ?? "—"}
                          </pre>
                        </div>
                        <div>
                          <p className="mb-1 text-xs font-semibold text-brand-navy">Depois</p>
                          <pre className="max-h-56 overflow-auto rounded border border-border bg-card p-2 text-xs">
                            {ev.afterJson ?? "—"}
                          </pre>
                        </div>
                      </div>
                      <p className="mt-2 font-mono text-xs text-muted-foreground">
                        CorrelationId: {ev.correlationId}
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
