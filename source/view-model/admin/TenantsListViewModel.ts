import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { AdminTenantsRepositoryImpl } from "@/source/infrastructure/admin/AdminTenantsRepositoryImpl";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import {
  AdminApiError,
  type AdminOperationResult,
  type AdminTenantEntity,
  type AdminTenantFilters,
  type CreateTenantInput,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";
import { buildIdempotencyKey } from "./idempotencyKey";
import { isValidReason } from "./statusActions";

export interface UseTenantsListViewModelOptions {
  repository?: IAdminTenantsRepository;
  autoLoad?: boolean;
}

const DEFAULT_FILTERS: AdminTenantFilters = {
  plan: "",
  status: "",
  search: "",
  page: 1,
  pageSize: 50,
};

export function useTenantsListViewModel(options?: UseTenantsListViewModelOptions) {
  const { secureFetch } = useSecureFetch();
  const repository = useMemo(
    () => options?.repository ?? new AdminTenantsRepositoryImpl(secureFetch),
    [options?.repository, secureFetch],
  );

  const [items, setItems] = useState<AdminTenantEntity[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [filters, setFilters] = useState<AdminTenantFilters>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState<boolean>(options?.autoLoad !== false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [invalidFields, setInvalidFields] = useState<string[]>([]);
  const [lastCreatedNotice, setLastCreatedNotice] = useState<string | null>(null);

  const createIdempotencyKeyRef = useRef<string | null>(null);

  const loadTenants = useCallback(
    async (overrideFilters?: AdminTenantFilters) => {
      const active = overrideFilters ?? filters;
      const clampedPageSize = Math.min(50, Math.max(1, active.pageSize));
      setIsLoading(true);
      setError(null);
      try {
        const result = await repository.list({
          ...active,
          pageSize: clampedPageSize,
        });
        setItems(result.items);
        setTotal(result.total);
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
      void loadTenants();
    }
  }, [loadTenants, options?.autoLoad]);

  const updateFilters = useCallback(
    (patch: Partial<AdminTenantFilters>) => {
      setFilters((prev) => ({
        ...prev,
        ...patch,
        page: patch.page ?? 1,
        pageSize: Math.min(50, Math.max(1, patch.pageSize ?? prev.pageSize)),
      }));
    },
    [],
  );

  const beginCreateIntent = useCallback(() => {
    createIdempotencyKeyRef.current = buildIdempotencyKey();
    setCreateError(null);
    setInvalidFields([]);
  }, []);

  const resetCreateIntent = useCallback(() => {
    createIdempotencyKeyRef.current = null;
    setCreateError(null);
    setInvalidFields([]);
  }, []);

  const createTenant = useCallback(
    async (input: CreateTenantInput): Promise<AdminOperationResult | null> => {
      if (!isValidReason(input.reason)) {
        setCreateError(ADMIN_TEXTS.confirmDialog.reasonTooShort);
        setInvalidFields(["reason"]);
        return null;
      }

      if (!createIdempotencyKeyRef.current) {
        createIdempotencyKeyRef.current = buildIdempotencyKey();
      }

      setIsSubmitting(true);
      setCreateError(null);
      setInvalidFields([]);
      setLastCreatedNotice(null);

      try {
        const result = await repository.create(input, createIdempotencyKeyRef.current);
        createIdempotencyKeyRef.current = null;
        if (!result.firstAccessEmailSent) {
          setLastCreatedNotice(ADMIN_TEXTS.tenantDetail.firstAccessEmailFailedNotice);
        }
        await loadTenants();
        return result;
      } catch (err) {
        if (err instanceof AdminApiError) {
          if (err.errorCode === "IDEMPOTENCY_IN_PROGRESS") {
            setCreateError(ADMIN_TEXTS.common.inProgressError);
          } else if (err.errorCode === "IDEMPOTENCY_BODY_MISMATCH") {
            setCreateError(ADMIN_TEXTS.common.bodyMismatchError);
          } else {
            setCreateError(err.message);
          }
          const details = err.data as { invalidFields?: string[] } | undefined;
          if (Array.isArray(details?.invalidFields)) {
            setInvalidFields(details.invalidFields);
          }
        } else {
          setCreateError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
        }
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [repository, loadTenants],
  );

  return {
    state: {
      items,
      total,
      filters,
      isLoading,
      isSubmitting,
      error,
      createError,
      invalidFields,
      lastCreatedNotice,
    },
    actions: {
      loadTenants,
      updateFilters,
      beginCreateIntent,
      resetCreateIntent,
      createTenant,
      clearNotice: () => setLastCreatedNotice(null),
    },
  };
}
