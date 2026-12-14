"use client";

import React from "react";
import Link from "next/link";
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
import type { AdminTenantEntity } from "@/source/model/entities/admin/AdminTenantEntity";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export interface TenantsTableProps {
  items: AdminTenantEntity[];
  isLoading: boolean;
}

function statusBadgeVariant(
  status: SubscriptionStatus,
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "Active":
      return "default";
    case "PastDue":
      return "secondary";
    case "Suspended":
    case "Cancelled":
      return "destructive";
    default:
      return "outline";
  }
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("pt-BR");
}

export function TenantsTable({ items, isLoading }: TenantsTableProps) {
  if (isLoading) {
    return (
      <div data-testid="tenants-table-skeleton" className="space-y-3 rounded-lg border border-border bg-card p-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        data-testid="tenants-empty-state"
        className="rounded-lg border border-border bg-card p-8 text-center"
      >
        <p className="font-heading text-base font-semibold text-brand-navy">
          {ADMIN_TEXTS.tenantsList.emptyTitle}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ADMIN_TEXTS.tenantsList.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <Table data-testid="tenants-table">
        <TableHeader>
          <TableRow>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.tenant}</TableHead>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.plan}</TableHead>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.status}</TableHead>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.studentsQuota}</TableHead>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.usersLimit}</TableHead>
            <TableHead>{ADMIN_TEXTS.tenantsList.columns.period}</TableHead>
            <TableHead className="text-right">
              {ADMIN_TEXTS.tenantsList.columns.actions}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.tenantId}>
              <TableCell>
                <div className="font-medium text-brand-navy">
                  {item.ownerName || "—"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.ownerEmail || "—"}
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  {item.tenantId}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{item.planType}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusBadgeVariant(item.status)}>
                  {ADMIN_TEXTS.subscriptionStatus[item.status] ?? item.status}
                </Badge>
              </TableCell>
              <TableCell>
                {item.usedStudents} /{" "}
                {item.quotaDocuments === 0
                  ? ADMIN_TEXTS.tenantsList.unlimitedLabel
                  : item.quotaDocuments}
              </TableCell>
              <TableCell>
                {item.userCount} /{" "}
                {item.maxUsers === 0
                  ? ADMIN_TEXTS.tenantsList.unlimitedLabel
                  : item.maxUsers}
              </TableCell>
              <TableCell className="text-xs">
                <div>Início: {formatDate(item.startDate)}</div>
                <div>Término: {formatDate(item.endDate)}</div>
              </TableCell>
              <TableCell className="text-right">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/admin/tenants/${encodeURIComponent(item.tenantId)}`}>
                    {ADMIN_TEXTS.tenantsList.viewDetail}
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
