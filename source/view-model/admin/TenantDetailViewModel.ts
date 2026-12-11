import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { AdminTenantsRepositoryImpl } from "@/source/infrastructure/admin/AdminTenantsRepositoryImpl";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import {
  AdminApiError,
  type AdminOperationResult,
  type ChangePlanInput,
  type ChangeQuotaInput,
  type ExtendSubscriptionInput,
  type StatusActionInput,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type {
  AdminProfessionalConfig,
  AdminTenantDetailEntity,
  UpdateAdminProfessionalConfigInput,
} from "@/source/model/entities/admin/AdminTenantDetailEntity";
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";
import { buildIdempotencyKey } from "./idempotencyKey";
import { getAvailableStatusActions, isValidReason } from "./statusActions";

export interface QuotaExceededNotice {
  usedStudents: number;
  quotaLimit: number;
}

export interface UsersExceededNotice {
  userCount: number;
  maxUsersLimit: number;
}

export interface UseTenantDetailViewModelOptions {
  repository?: IAdminTenantsRepository;
  autoLoad?: boolean;
}

export function useTenantDetailViewModel(
  tenantId: string,
  options?: UseTenantDetailViewModelOptions,
) {
  const { secureFetch } = useSecureFetch();
  const repository = useMemo(
    () => options?.repository ?? new AdminTenantsRepositoryImpl(secureFetch),
    [options?.repository, secureFetch],
  );

  const [detail, setDetail] = useState<AdminTenantDetailEntity | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(options?.autoLoad !== false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [quotaNotice, setQuotaNotice] = useState<QuotaExceededNotice | null>(null);
  const [usersNotice, setUsersNotice] = useState<UsersExceededNotice | null>(null);
  const [subordinatesNotice, setSubordinatesNotice] = useState<number | null>(null);
  const [concurrentReloadNotice, setConcurrentReloadNotice] = useState<string | null>(null);

  const actionIdempotencyKeyRef = useRef<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!tenantId) return;
    setIsLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await repository.getDetail(tenantId);
      setDetail(data);
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
      }
    } finally {
      setIsLoading(false);
    }
  }, [repository, tenantId]);

  useEffect(() => {
    if (options?.autoLoad !== false && tenantId) {
      void loadDetail();
    }
  }, [loadDetail, options?.autoLoad, tenantId]);

  const beginActionIntent = useCallback(() => {
    actionIdempotencyKeyRef.current = buildIdempotencyKey();
    setError(null);
    setQuotaNotice(null);
    setConcurrentReloadNotice(null);
  }, []);

  const clearActionIntent = useCallback(() => {
    actionIdempotencyKeyRef.current = null;
  }, []);

  const runMutation = useCallback(
    async (
      reason: string,
      executor: (key: string) => Promise<AdminOperationResult>,
    ): Promise<boolean> => {
      if (!isValidReason(reason)) {
        setError(ADMIN_TEXTS.confirmDialog.reasonTooShort);
        return false;
      }

      if (!actionIdempotencyKeyRef.current) {
        actionIdempotencyKeyRef.current = buildIdempotencyKey();
      }

      setIsSubmitting(true);
      setError(null);
      setQuotaNotice(null);
      setUsersNotice(null);
      setSubordinatesNotice(null);
      setConcurrentReloadNotice(null);

      try {
        const result = await executor(actionIdempotencyKeyRef.current);
        actionIdempotencyKeyRef.current = null;

        if (result.quotaExceeded) {
          // Req 16.7 / Task 11.5: exibe aviso com Uso_Alunos e Cota_Alunos e mantém estado anterior sem aplicar localmente
          setQuotaNotice({
            usedStudents: result.usedStudents ?? detail?.current.usedStudents ?? 0,
            quotaLimit: result.quotaLimit ?? result.tenant.quotaDocuments,
          });
          return false;
        }

        if (result.usersExceeded && result.userCount != null && result.maxUsersLimit != null) {
          setUsersNotice({
            userCount: result.userCount,
            maxUsersLimit: result.maxUsersLimit,
          });
        }

        if (result.subordinatesRetained && result.subordinateCount != null) {
          setSubordinatesNotice(result.subordinateCount);
        }

        await loadDetail();
        return true;
      } catch (err) {
        if (err instanceof AdminApiError) {
          if (err.errorCode === "CONCURRENT_MODIFICATION") {
            actionIdempotencyKeyRef.current = null;
            setConcurrentReloadNotice(ADMIN_TEXTS.tenantDetail.concurrentReloadNotice);
            await loadDetail();
          } else if (err.errorCode === "IDEMPOTENCY_IN_PROGRESS") {
            setError(ADMIN_TEXTS.common.inProgressError);
          } else if (err.errorCode === "IDEMPOTENCY_BODY_MISMATCH") {
            setError(ADMIN_TEXTS.common.bodyMismatchError);
          } else {
            setError(err.message);
          }
        } else {
          setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
        }
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [detail?.current.usedStudents, loadDetail],
  );

  const changePlan = useCallback(
    (input: Omit<ChangePlanInput, "concurrencyStamp">) => {
      if (!detail) return Promise.resolve(false);
      return runMutation(input.reason, (key) =>
        repository.changePlan(
          tenantId,
          { ...input, concurrencyStamp: detail.current.concurrencyStamp },
          key,
        ),
      );
    },
    [detail, repository, runMutation, tenantId],
  );

  const changeQuota = useCallback(
    (input: Omit<ChangeQuotaInput, "concurrencyStamp">) => {
      if (!detail) return Promise.resolve(false);
      return runMutation(input.reason, (key) =>
        repository.changeQuota(
          tenantId,
          { ...input, concurrencyStamp: detail.current.concurrencyStamp },
          key,
        ),
      );
    },
    [detail, repository, runMutation, tenantId],
  );

  const suspend = useCallback(
    (reason: string) => {
      if (!detail) return Promise.resolve(false);
      const body: StatusActionInput = {
        reason,
        concurrencyStamp: detail.current.concurrencyStamp,
      };
      return runMutation(reason, (key) => repository.suspend(tenantId, body, key));
    },
    [detail, repository, runMutation, tenantId],
  );

  const reactivate = useCallback(
    (reason: string, newEndDate?: string | null) => {
      if (!detail) return Promise.resolve(false);
      const body: StatusActionInput = {
        reason,
        concurrencyStamp: detail.current.concurrencyStamp,
        newEndDate: newEndDate || null,
      };
      return runMutation(reason, (key) => repository.reactivate(tenantId, body, key));
    },
    [detail, repository, runMutation, tenantId],
  );

  const cancel = useCallback(
    (reason: string) => {
      if (!detail) return Promise.resolve(false);
      const body: StatusActionInput = {
        reason,
        concurrencyStamp: detail.current.concurrencyStamp,
      };
      return runMutation(reason, (key) => repository.cancel(tenantId, body, key));
    },
    [detail, repository, runMutation, tenantId],
  );

  const extend = useCallback(
    (input: Omit<ExtendSubscriptionInput, "concurrencyStamp">) => {
      if (!detail) return Promise.resolve(false);
      return runMutation(input.reason, (key) =>
        repository.extend(
          tenantId,
          { ...input, concurrencyStamp: detail.current.concurrencyStamp },
          key,
        ),
      );
    },
    [detail, repository, runMutation, tenantId],
  );

  const updateProfessionalConfig = useCallback(
    async (input: UpdateAdminProfessionalConfigInput): Promise<AdminProfessionalConfig | null> => {
      if (!isValidReason(input.reason)) {
        setError(ADMIN_TEXTS.confirmDialog.reasonTooShort);
        return null;
      }
      setIsSubmitting(true);
      setError(null);
      try {
        const updated = await repository.updateProfessionalConfig(tenantId, input);
        await loadDetail();
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : ADMIN_TEXTS.common.genericError);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadDetail, repository, tenantId],
  );

  const availableActions = useMemo(
    () =>
      getAvailableStatusActions(
        detail?.current.planType,
        detail?.current.status,
        Boolean(detail?.current),
      ),
    [detail],
  );

  return {
    state: {
      detail,
      isLoading,
      isSubmitting,
      notFound,
      error,
      quotaNotice,
      usersNotice,
      subordinatesNotice,
      concurrentReloadNotice,
      availableActions,
    },
    actions: {
      loadDetail,
      beginActionIntent,
      clearActionIntent,
      changePlan,
      changeQuota,
      suspend,
      reactivate,
      cancel,
      extend,
      updateProfessionalConfig,
      clearNotices: () => {
        setError(null);
        setQuotaNotice(null);
        setUsersNotice(null);
        setSubordinatesNotice(null);
        setConcurrentReloadNotice(null);
      },
    },
  };
}
