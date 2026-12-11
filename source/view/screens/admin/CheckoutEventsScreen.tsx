"use client";

import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { ICheckoutEventsRepository } from "@/source/model/repositories/admin/ICheckoutEventsRepository";
import { useCheckoutEventsViewModel } from "@/source/view-model/admin/CheckoutEventsViewModel";
import { AdminNavTabs } from "@/source/view/components/admin/AdminNavTabs";
import { CheckoutEventsFiltersBar } from "@/source/view/components/admin/CheckoutEventsFiltersBar";
import { CheckoutEventsTable } from "@/source/view/components/admin/CheckoutEventsTable";

export interface CheckoutEventsScreenProps {
  initialExternalOrderId?: string;
  repository?: ICheckoutEventsRepository;
}

export function CheckoutEventsScreen({
  initialExternalOrderId,
  repository,
}: CheckoutEventsScreenProps) {
  const { state, actions } = useCheckoutEventsViewModel({
    initialExternalOrderId,
    repository,
  });

  const totalPages = Math.max(1, Math.ceil(state.totalCount / state.filters.pageSize));

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 font-sans">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-navy">
          {ADMIN_TEXTS.checkoutEvents.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {ADMIN_TEXTS.checkoutEvents.subtitle}
        </p>
      </div>

      <AdminNavTabs active="checkout" />

      {state.reprocessSuccess && (
        <Alert className="border-brand-navy bg-brand-ice text-brand-navy">
          <AlertDescription>{state.reprocessSuccess}</AlertDescription>
        </Alert>
      )}

      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <CheckoutEventsFiltersBar filters={state.filters} onChange={actions.updateFilters} />

      <CheckoutEventsTable
        items={state.items}
        isLoading={state.isLoading}
        isSubmitting={state.isSubmitting}
        serverError={state.error}
        revealedPayloads={state.revealedPayloads}
        onRevealPayload={actions.revealPayload}
        onHidePayload={actions.hidePayload}
        onReprocess={actions.reprocessEvent}
      />

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-muted-foreground">
          {ADMIN_TEXTS.common.pageInfo(state.filters.page, totalPages, state.totalCount)}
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
