"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";
import { useTenantsListViewModel } from "@/source/view-model/admin/TenantsListViewModel";
import { AdminNavTabs } from "@/source/view/components/admin/AdminNavTabs";
import { CreateTenantDialog } from "@/source/view/components/admin/CreateTenantDialog";
import { TenantFiltersBar } from "@/source/view/components/admin/TenantFiltersBar";
import { TenantsTable } from "@/source/view/components/admin/TenantsTable";

export interface TenantsListScreenProps {
  repository?: IAdminTenantsRepository;
}

export function TenantsListScreen({ repository }: TenantsListScreenProps) {
  const { state, actions } = useTenantsListViewModel({ repository });
  const [createOpen, setCreateOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(state.total / state.filters.pageSize));

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 font-sans">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-navy">
            {ADMIN_TEXTS.tenantsList.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ADMIN_TEXTS.tenantsList.subtitle}
          </p>
        </div>

        <Button
          type="button"
          className="bg-brand-orange text-white hover:bg-brand-orange-dark"
          onClick={() => {
            actions.beginCreateIntent();
            setCreateOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {ADMIN_TEXTS.tenantsList.createButton}
        </Button>
      </div>

      <AdminNavTabs active="tenants" />

      {state.lastCreatedNotice && (
        <Alert className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertDescription>{state.lastCreatedNotice}</AlertDescription>
        </Alert>
      )}

      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <TenantFiltersBar filters={state.filters} onChange={actions.updateFilters} />

      <TenantsTable items={state.items} isLoading={state.isLoading} />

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

      <CreateTenantDialog
        open={createOpen}
        isSubmitting={state.isSubmitting}
        serverError={state.createError}
        invalidFields={state.invalidFields}
        onSubmit={async (input) => {
          const result = await actions.createTenant(input);
          return Boolean(result);
        }}
        onClose={() => {
          actions.resetCreateIntent();
          setCreateOpen(false);
        }}
      />
    </div>
  );
}
