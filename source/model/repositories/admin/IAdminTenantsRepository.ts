import type {
  AdminOperationResult,
  AdminTenantFilters,
  AdminTenantListPage,
  ChangePlanInput,
  ChangeQuotaInput,
  CreateTenantInput,
  ExtendSubscriptionInput,
  StatusActionInput,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type {
  AdminProfessionalConfig,
  AdminTenantDetailEntity,
  UpdateAdminProfessionalConfigInput,
} from "@/source/model/entities/admin/AdminTenantDetailEntity";

export interface IAdminTenantsRepository {
  list(filters: AdminTenantFilters, signal?: AbortSignal): Promise<AdminTenantListPage>;
  getDetail(tenantId: string, signal?: AbortSignal): Promise<AdminTenantDetailEntity>;
  create(input: CreateTenantInput, idempotencyKey: string, signal?: AbortSignal): Promise<AdminOperationResult>;
  changePlan(
    tenantId: string,
    input: ChangePlanInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  changeQuota(
    tenantId: string,
    input: ChangeQuotaInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  suspend(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  reactivate(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  cancel(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  extend(
    tenantId: string,
    input: ExtendSubscriptionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult>;
  getProfessionalConfig(tenantId: string, signal?: AbortSignal): Promise<AdminProfessionalConfig>;
  updateProfessionalConfig(
    tenantId: string,
    input: UpdateAdminProfessionalConfigInput,
    signal?: AbortSignal,
  ): Promise<AdminProfessionalConfig>;
}
