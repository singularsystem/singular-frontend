"use client";

import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { IAdminAuditRepository } from "@/source/model/repositories/admin/IAdminAuditRepository";
import { useAuditViewModel } from "@/source/view-model/admin/AuditViewModel";
import { AdminNavTabs } from "@/source/view/components/admin/AdminNavTabs";
import { AuditFiltersBar } from "@/source/view/components/admin/AuditFiltersBar";
import { AuditTable } from "@/source/view/components/admin/AuditTable";

export interface AuditScreenProps {
  repository?: IAdminAuditRepository;
}

export function AuditScreen({ repository }: AuditScreenProps) {
  const { state, actions } = useAuditViewModel({ repository });
  const totalPages = Math.max(1, Math.ceil(state.total / state.filters.pageSize));

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 font-sans">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-navy">
          {ADMIN_TEXTS.audit.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {ADMIN_TEXTS.audit.subtitle}
        </p>
      </div>

      <AdminNavTabs active="audit" />

      {state.retentionPolicy && (
        <Alert className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertDescription>
            <strong>{ADMIN_TEXTS.audit.retentionLabel}</strong> {state.retentionPolicy}
          </AlertDescription>
        </Alert>
      )}

      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <AuditFiltersBar
        filters={state.filters}
        onChange={actions.updateFilters}
        onClear={actions.clearFilters}
      />

      <AuditTable items={state.items} isLoading={state.isLoading} />

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          {ADMIN_TEXTS.common.pageInfo(state.filters.page, totalPages, state.total)}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={state.filters.page <= 1 || state.isLoading}
            onClick={() => actions.updateFilters({ page: state.filters.page - 1 })}
          >
            {ADMIN_TEXTS.common.previousPage}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={state.filters.page >= totalPages || state.isLoading}
            onClick={() => actions.updateFilters({ page: state.filters.page + 1 })}
          >
            {ADMIN_TEXTS.common.nextPage}
          </Button>
        </div>
      </div>
    </div>
  );
}
