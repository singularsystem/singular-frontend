import { useCallback, useEffect, useMemo, useState } from "react";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { AdminCheckoutEventsRepositoryImpl } from "@/source/infrastructure/admin/AdminCheckoutEventsRepositoryImpl";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  CheckoutEventItem,
  CheckoutEventsFilters,
  CheckoutPayloadResult,
} from "@/source/model/entities/admin/AdminAuditEventEntity";
import type { ICheckoutEventsRepository } from "@/source/model/repositories/admin/ICheckoutEventsRepository";
import { isValidReason } from "./statusActions";

export interface UseCheckoutEventsViewModelOptions {
  repository?: ICheckoutEventsRepository;
  initialExternalOrderId?: string;
  autoLoad?: boolean;
}

export function useCheckoutEventsViewModel(
  options?: UseCheckoutEventsViewModelOptions,
) {
  const { secureFetch } = useSecureFetch();
  const repository = useMemo(
    () => options?.repository ?? new AdminCheckoutEventsRepositoryImpl(secureFetch),
    [options?.repository, secureFetch],
  );

  const [filters, setFilters] = useState<CheckoutEventsFilters>({
    fromUtc: "",
    toUtc: "",
    gateway: "",
    externalOrderId: options?.initialExternalOrderId ?? "",
    status: "",
    page: 1,
    pageSize: 50,
  });
  const [items, setItems] = useState<CheckoutEventItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(options?.autoLoad !== false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [revealedPayloads, setRevealedPayloads] = useState<
    Record<string, CheckoutPayloadResult>
  >({});
  const [reprocessSuccess, setReprocessSuccess] = useState<string | null>(null);

  const loadEvents = useCallback(
    async (overrideFilters?: CheckoutEventsFilters) => {
      const active = overrideFilters ?? filters;
      if (
        active.fromUtc &&
        active.toUtc &&
        new Date(active.fromUtc).getTime() > new Date(active.toUtc).getTime()
      ) {
        setError(ADMIN_TEXTS.audit.invalidDateRange);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const res = await repository.listEvents({
          ...active,
          pageSize: Math.min(50, Math.max(1, active.pageSize)),
        });
        setItems(res.items);
        setTotalCount(res.totalCount);
      } catch (err) {
        setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
      } finally {
        setIsLoading(false);
      }
    },
    [repository, filters],
  );

  useEffect(() => {
    if (options?.autoLoad !== false) {
      void loadEvents();
    }
  }, [loadEvents, options?.autoLoad]);

  const updateFilters = useCallback((patch: Partial<CheckoutEventsFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page ?? 1,
      pageSize: Math.min(50, Math.max(1, patch.pageSize ?? prev.pageSize)),
    }));
  }, []);

  const revealPayload = useCallback(
    async (id: string) => {
      setError(null);
      try {
        const payload = await repository.getPayload(id, true);
        setRevealedPayloads((prev) => ({ ...prev, [id]: payload }));
      } catch (err) {
        setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
      }
    },
    [repository],
  );

  const hidePayload = useCallback((id: string) => {
    setRevealedPayloads((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const reprocessEvent = useCallback(
    async (id: string, reason: string): Promise<boolean> => {
      if (!isValidReason(reason)) {
        setError(ADMIN_TEXTS.confirmDialog.reasonTooShort);
        return false;
      }
      setIsSubmitting(true);
      setError(null);
      setReprocessSuccess(null);
      try {
        const res = await repository.reprocess(id, reason);
        setReprocessSuccess(`Evento ${res.auditEventId} enfileirado (Job ${res.jobId}).`);
        await loadEvents();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadEvents, repository],
  );

  return {
    state: {
      items,
      totalCount,
      filters,
      isLoading,
      isSubmitting,
      error,
      revealedPayloads,
      reprocessSuccess,
    },
    actions: {
      loadEvents,
      updateFilters,
      revealPayload,
      hidePayload,
      reprocessEvent,
      clearFeedback: () => {
        setError(null);
        setReprocessSuccess(null);
      },
    },
  };
}
