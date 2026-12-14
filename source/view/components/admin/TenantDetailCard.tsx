"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { AdminTenantEntity } from "@/source/model/entities/admin/AdminTenantEntity";

export interface TenantDetailCardProps {
  tenant: AdminTenantEntity;
}

export function TenantDetailCard({ tenant }: TenantDetailCardProps) {
  const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("pt-BR") : "—";

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="font-heading text-xl text-brand-navy">
            {tenant.ownerName || tenant.tenantId}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{tenant.ownerEmail || "—"}</p>
          <p className="font-mono text-xs text-muted-foreground">{tenant.tenantId}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{tenant.planType}</Badge>
          <Badge
            variant={
              tenant.status === "Active"
                ? "default"
                : tenant.status === "PastDue"
                  ? "secondary"
                  : "destructive"
            }
          >
            {ADMIN_TEXTS.subscriptionStatus[tenant.status] ?? tenant.status}
          </Badge>
          {tenant.externalPaymentId && (
            <Button asChild size="sm" variant="outline">
              <Link
                data-testid="checkout-shortcut-link"
                href={`/admin/checkout?externalOrderId=${encodeURIComponent(tenant.externalPaymentId)}`}
              >
                {ADMIN_TEXTS.tenantDetail.checkoutShortcut}
              </Link>
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-border bg-brand-ice p-3">
          <p className="text-xs text-muted-foreground">Uso / Cota de Alunos</p>
          <p className="mt-1 font-heading text-lg font-semibold text-brand-navy">
            {tenant.usedStudents} /{" "}
            {tenant.quotaDocuments === 0
              ? ADMIN_TEXTS.tenantsList.unlimitedLabel
              : tenant.quotaDocuments}
          </p>
        </div>

        <div className="rounded-md border border-border bg-brand-ice p-3">
          <p className="text-xs text-muted-foreground">Usuários / Limite</p>
          <p className="mt-1 font-heading text-lg font-semibold text-brand-navy">
            {tenant.userCount} /{" "}
            {tenant.maxUsers === 0
              ? ADMIN_TEXTS.tenantsList.unlimitedLabel
              : tenant.maxUsers}
          </p>
        </div>

        <div className="rounded-md border border-border bg-brand-ice p-3">
          <p className="text-xs text-muted-foreground">Início da Vigência</p>
          <p className="mt-1 text-sm font-medium text-brand-navy">
            {formatDate(tenant.startDate)}
          </p>
        </div>

        <div className="rounded-md border border-border bg-brand-ice p-3">
          <p className="text-xs text-muted-foreground">Término da Vigência</p>
          <p className="mt-1 text-sm font-medium text-brand-navy">
            {formatDate(tenant.endDate)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
