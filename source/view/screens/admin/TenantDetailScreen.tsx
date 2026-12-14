"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";
import { useTenantDetailViewModel } from "@/source/view-model/admin/TenantDetailViewModel";
import { AdminNavTabs } from "@/source/view/components/admin/AdminNavTabs";
import { AuditTable } from "@/source/view/components/admin/AuditTable";
import { ProfessionalConfigForm } from "@/source/view/components/admin/ProfessionalConfigForm";
import { SubscriptionActionsPanel } from "@/source/view/components/admin/SubscriptionActionsPanel";
import { TenantDetailCard } from "@/source/view/components/admin/TenantDetailCard";

export interface TenantDetailScreenProps {
  tenantId: string;
  repository?: IAdminTenantsRepository;
}

export function TenantDetailScreen({ tenantId, repository }: TenantDetailScreenProps) {
  const { state, actions } = useTenantDetailViewModel(tenantId, { repository });

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 font-sans">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1 text-brand-navy">
            <Link href="/admin/tenants">
              <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
              {ADMIN_TEXTS.navigation.backToList}
            </Link>
          </Button>
          <h1 className="font-heading text-2xl font-bold text-brand-navy">
            {ADMIN_TEXTS.tenantDetail.title}
          </h1>
        </div>
      </div>

      <AdminNavTabs active="tenants" />

      {state.isLoading && !state.detail && (
        <div data-testid="tenant-detail-skeleton" className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}

      {state.notFound && (
        <Card data-testid="tenant-not-found" className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-heading text-brand-navy">
              {ADMIN_TEXTS.tenantDetail.notFoundTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {ADMIN_TEXTS.tenantDetail.notFoundDescription}
            </p>
          </CardContent>
        </Card>
      )}

      {state.concurrentReloadNotice && (
        <Alert data-testid="concurrent-reload-alert" className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertTitle>Atualização concorrente detectada</AlertTitle>
          <AlertDescription>{state.concurrentReloadNotice}</AlertDescription>
        </Alert>
      )}

      {state.quotaNotice && (
        <Alert data-testid="quota-exceeded-alert" variant="destructive">
          <AlertTitle>Cota abaixo do uso atual</AlertTitle>
          <AlertDescription>
            {ADMIN_TEXTS.tenantDetail.quotaExceededWarning(
              state.quotaNotice.usedStudents,
              state.quotaNotice.quotaLimit,
            )}
          </AlertDescription>
        </Alert>
      )}

      {state.usersNotice && (
        <Alert data-testid="users-exceeded-alert" className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertDescription>
            {ADMIN_TEXTS.tenantDetail.usersExceededWarning(
              state.usersNotice.userCount,
              state.usersNotice.maxUsersLimit,
            )}
          </AlertDescription>
        </Alert>
      )}

      {state.subordinatesNotice != null && (
        <Alert data-testid="subordinates-retained-alert" className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertDescription>
            {ADMIN_TEXTS.tenantDetail.subordinatesRetainedNotice(state.subordinatesNotice)}
          </AlertDescription>
        </Alert>
      )}

      {state.error && !state.notFound && (
        <Alert data-testid="tenant-detail-error-alert" variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.detail && (
        <>
          <TenantDetailCard tenant={state.detail.current} />

          <SubscriptionActionsPanel
            tenant={state.detail.current}
            availableActions={state.availableActions}
            isSubmitting={state.isSubmitting}
            serverError={state.error}
            onBeginIntent={actions.beginActionIntent}
            onClearIntent={actions.clearActionIntent}
            onChangePlan={(newPlanType, quotaDocuments, maxUsers, reason) =>
              actions.changePlan({ newPlanType, quotaDocuments, maxUsers, reason })
            }
            onChangeQuota={(quotaDocuments, maxUsers, reason) =>
              actions.changeQuota({ quotaDocuments, maxUsers, reason })
            }
            onExtend={(newEndDate, reason) =>
              actions.extend({ newEndDate, reason })
            }
            onSuspend={(reason) => actions.suspend(reason)}
            onReactivate={(reason, newEndDate) => actions.reactivate(reason, newEndDate)}
            onCancel={(reason) => actions.cancel(reason)}
          />

          <ProfessionalConfigForm
            tenantLabel={state.detail.current.ownerName || state.detail.current.tenantId}
            config={state.detail.professionalConfig}
            isSubmitting={state.isSubmitting}
            serverError={state.error}
            onSave={async (input) => Boolean(await actions.updateProfessionalConfig(input))}
          />

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-brand-navy">
                {ADMIN_TEXTS.tenantDetail.historySection}
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plano</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Início</TableHead>
                    <TableHead>Término</TableHead>
                    <TableHead>Cota Alunos / Máx. Usuários</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.detail.history.map((hist) => (
                    <TableRow key={hist.id}>
                      <TableCell>{hist.planType}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {ADMIN_TEXTS.subscriptionStatus[hist.status] ?? hist.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(hist.startDate).toLocaleDateString("pt-BR")}</TableCell>
                      <TableCell>
                        {hist.endDate ? new Date(hist.endDate).toLocaleDateString("pt-BR") : "—"}
                      </TableCell>
                      <TableCell>
                        {hist.quotaDocuments} / {hist.maxUsers}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-brand-navy">
                {ADMIN_TEXTS.tenantDetail.usersSection}
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Ativo</TableHead>
                    <TableHead>Criado em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.detail.users.map((u) => (
                    <TableRow key={u.userId}>
                      <TableCell>{u.fullName}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <Badge key={r} variant="secondary">
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{u.isActive ? "Sim" : "Não"}</TableCell>
                      <TableCell>{new Date(u.createdAt).toLocaleDateString("pt-BR")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-brand-navy">
                {ADMIN_TEXTS.tenantDetail.auditSection}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AuditTable items={state.detail.recentAuditEvents} isLoading={false} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
