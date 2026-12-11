import { AdminApiError } from "@/source/model/entities/admin/AdminTenantEntity";
import type {
  AdminAuditFilters,
  AdminAuditPage,
} from "@/source/model/entities/admin/AdminAuditEventEntity";
import type { IAdminAuditRepository } from "@/source/model/repositories/admin/IAdminAuditRepository";

type SecureFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class AdminAuditRepositoryImpl implements IAdminAuditRepository {
  private readonly apiUrl: string;

  constructor(
    private readonly secureFetch: SecureFetch,
    apiUrl?: string,
  ) {
    this.apiUrl = apiUrl ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  }

  async query(
    filters: AdminAuditFilters,
    signal?: AbortSignal,
  ): Promise<AdminAuditPage> {
    const params = new URLSearchParams({
      page: String(filters.page),
      pageSize: String(filters.pageSize),
    });
    if (filters.tenantId?.trim()) params.set("tenantId", filters.tenantId.trim());
    if (filters.actorUserId?.trim()) params.set("actorUserId", filters.actorUserId.trim());
    if (filters.action?.trim()) params.set("action", filters.action.trim());
    if (filters.fromUtc?.trim()) params.set("fromUtc", filters.fromUtc.trim());
    if (filters.toUtc?.trim()) params.set("toUtc", filters.toUtc.trim());

    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/audit?${params.toString()}`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new AdminApiError(
        res.status,
        err?.errorCode,
        err?.message || `Erro ao consultar auditoria (${res.status}).`,
        err?.data,
      );
    }

    const json = await res.json();
    return json.data;
  }
}
