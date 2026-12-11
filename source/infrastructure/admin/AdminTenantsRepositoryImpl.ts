import {
  AdminApiError,
  type AdminOperationResult,
  type AdminTenantFilters,
  type AdminTenantListPage,
  type ChangePlanInput,
  type ChangeQuotaInput,
  type CreateTenantInput,
  type ExtendSubscriptionInput,
  type StatusActionInput,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type {
  AdminProfessionalConfig,
  AdminTenantDetailEntity,
  UpdateAdminProfessionalConfigInput,
} from "@/source/model/entities/admin/AdminTenantDetailEntity";
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";

type SecureFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

async function parseErrorResponse(res: Response): Promise<AdminApiError> {
  const body = await res.json().catch(() => ({}));
  return new AdminApiError(
    res.status,
    body?.errorCode,
    body?.message || `Erro na requisição (${res.status}).`,
    body?.data,
  );
}

export class AdminTenantsRepositoryImpl implements IAdminTenantsRepository {
  private readonly apiUrl: string;

  constructor(
    private readonly secureFetch: SecureFetch,
    apiUrl?: string,
  ) {
    this.apiUrl = apiUrl ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  }

  async list(
    filters: AdminTenantFilters,
    signal?: AbortSignal,
  ): Promise<AdminTenantListPage> {
    const params = new URLSearchParams({
      page: String(filters.page),
      pageSize: String(filters.pageSize),
    });
    if (filters.plan) params.set("plan", filters.plan);
    if (filters.status) params.set("status", filters.status);
    if (filters.search?.trim()) params.set("search", filters.search.trim());

    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants?${params.toString()}`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  async getDetail(
    tenantId: string,
    signal?: AbortSignal,
  ): Promise<AdminTenantDetailEntity> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants/${encodeURIComponent(tenantId)}`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  async create(
    input: CreateTenantInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    const res = await this.secureFetch(`${this.apiUrl}/api/v1/admin/tenants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(input),
      signal,
    });

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  async changePlan(
    tenantId: string,
    input: ChangePlanInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    return this.postSubscriptionAction(
      tenantId,
      "change-plan",
      input,
      idempotencyKey,
      signal,
    );
  }

  async changeQuota(
    tenantId: string,
    input: ChangeQuotaInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants/${encodeURIComponent(tenantId)}/subscription/quota`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(input),
        signal,
      },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  async suspend(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    return this.postSubscriptionAction(
      tenantId,
      "suspend",
      input,
      idempotencyKey,
      signal,
    );
  }

  async reactivate(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    return this.postSubscriptionAction(
      tenantId,
      "reactivate",
      input,
      idempotencyKey,
      signal,
    );
  }

  async cancel(
    tenantId: string,
    input: StatusActionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    return this.postSubscriptionAction(
      tenantId,
      "cancel",
      input,
      idempotencyKey,
      signal,
    );
  }

  async extend(
    tenantId: string,
    input: ExtendSubscriptionInput,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    return this.postSubscriptionAction(
      tenantId,
      "extend",
      input,
      idempotencyKey,
      signal,
    );
  }

  async getProfessionalConfig(
    tenantId: string,
    signal?: AbortSignal,
  ): Promise<AdminProfessionalConfig> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants/${encodeURIComponent(tenantId)}/professional-config`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  async updateProfessionalConfig(
    tenantId: string,
    input: UpdateAdminProfessionalConfigInput,
    signal?: AbortSignal,
  ): Promise<AdminProfessionalConfig> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants/${encodeURIComponent(tenantId)}/professional-config`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
        signal,
      },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }

  private async postSubscriptionAction(
    tenantId: string,
    actionSegment: string,
    body: unknown,
    idempotencyKey: string,
    signal?: AbortSignal,
  ): Promise<AdminOperationResult> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/tenants/${encodeURIComponent(tenantId)}/subscription/${actionSegment}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(body),
        signal,
      },
    );

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    const json = await res.json();
    return json.data;
  }
}
