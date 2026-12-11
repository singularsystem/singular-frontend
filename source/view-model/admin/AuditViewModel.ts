import { useCallback, useEffect, useMemo, useState } from "react";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { AdminAuditRepositoryImpl } from "@/source/infrastructure/admin/AdminAuditRepositoryImpl";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  AdminAuditEventEntity,
  AdminAuditFilters,
} from "@/source/model/entities/admin/AdminAuditEventEntity";
import type { IAdminAuditRepository } from "@/source/model/repositories/admin/IAdminAuditRepository";

export interface UseAuditViewModelOptions {
  repository?: IAdminAuditRepository;
  autoLoad?: boolean;
}

const DEFAULT_FILTERS: AdminAuditFilters = {
  tenantId: "",
  actorUserId: "",
  action: "",
  fromUtc: "",
  toUtc: "",
  page: 1,
  pageSize: 50,
};

export function useAuditViewModel(options?: UseAuditViewModelOptions) {
  const { secureFetch } = useSecureFetch();
  const repository = useMemo(
    () => options?.repository ?? new AdminAuditRepositoryImpl(secureFetch),
    [options?.repository, secureFetch],
  );

  const [items, setItems] = useState<AdminAuditEventEntity[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [retentionPolicy, setRetentionPolicy] = useState<string>("");
  const [filters, setFilters] = useState<AdminAuditFilters>(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState<boolean>(options?.autoLoad !== false);
  const [error, setError] = useState<string | null>(null);

  const loadAudit = useCallback(
    async (overrideFilters?: AdminAuditFilters) => {
      const active = overrideFilters ?? filters;
      if (
        active.fromUtc &&
        active.toUtc &&
        new Date(active.fromUtc).getTime() > new Date(active.toUtc).getTime()
      ) {
        setError(ADMIN_TEXTS.audit.invalidDateRange);
        return;
      }

      const clampedPageSize = Math.min(50, Math.max(1, active.pageSize));
      setIsLoading(true);
      setError(null);
      try {
        const result = await repository.query({
          ...active,
          pageSize: clampedPageSize,
        });
        setItems(result.items);
        setTotal(result.total);
        setRetentionPolicy(result.retentionPolicy);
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
      void loadAudit();
    }
  }, [loadAudit, options?.autoLoad]);

  const updateFilters = useCallback((patch: Partial<AdminAuditFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page ?? 1,
      pageSize: Math.min(50, Math.max(1, patch.pageSize ?? prev.pageSize)),
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return {
    state: {
      items,
      total,
      retentionPolicy,
      filters,
      isLoading,
      error,
    },
    actions: {
      loadAudit,
      updateFilters,
      clearFilters,
    },
  };
}
