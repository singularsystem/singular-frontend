import { AdminApiError } from "@/source/model/entities/admin/AdminTenantEntity";
import type {
  CheckoutEventsFilters,
  CheckoutEventsPage,
  CheckoutPayloadResult,
  ReprocessCheckoutResult,
} from "@/source/model/entities/admin/AdminAuditEventEntity";
import type { ICheckoutEventsRepository } from "@/source/model/repositories/admin/ICheckoutEventsRepository";

type SecureFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class AdminCheckoutEventsRepositoryImpl implements ICheckoutEventsRepository {
  private readonly apiUrl: string;

  constructor(
    private readonly secureFetch: SecureFetch,
    apiUrl?: string,
  ) {
    this.apiUrl = apiUrl ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  }

  async listEvents(
    filters: CheckoutEventsFilters,
    signal?: AbortSignal,
  ): Promise<CheckoutEventsPage> {
    const params = new URLSearchParams({
      page: String(filters.page),
      pageSize: String(filters.pageSize),
    });
    if (filters.fromUtc?.trim()) params.set("fromUtc", filters.fromUtc.trim());
    if (filters.toUtc?.trim()) params.set("toUtc", filters.toUtc.trim());
    if (filters.gateway?.trim()) params.set("gateway", filters.gateway.trim());
    if (filters.externalOrderId?.trim()) {
      params.set("externalOrderId", filters.externalOrderId.trim());
    }
    if (filters.status?.trim()) params.set("status", filters.status.trim());

    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/checkout/events?${params.toString()}`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new AdminApiError(
        res.status,
        err?.errorCode,
        err?.message || `Erro ao listar eventos de checkout (${res.status}).`,
        err?.data,
      );
    }

    const json = await res.json();
    return json.data;
  }

  async getPayload(
    id: string,
    reveal: boolean,
    signal?: AbortSignal,
  ): Promise<CheckoutPayloadResult> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/checkout/events/${encodeURIComponent(id)}/payload?reveal=${reveal ? "true" : "false"}`,
      { method: "GET", signal },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new AdminApiError(
        res.status,
        err?.errorCode,
        err?.message || `Erro ao carregar payload (${res.status}).`,
        err?.data,
      );
    }

    const json = await res.json();
    return json.data;
  }

  async reprocess(
    id: string,
    reason: string,
    signal?: AbortSignal,
  ): Promise<ReprocessCheckoutResult> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/checkout/events/${encodeURIComponent(id)}/reprocess`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
        signal,
      },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new AdminApiError(
        res.status,
        err?.errorCode,
        err?.message || `Erro ao reprocessar evento (${res.status}).`,
        err?.data,
      );
    }

    const json = await res.json();
    return json.data;
  }
}
