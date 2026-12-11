import type {
  CheckoutEventsFilters,
  CheckoutEventsPage,
  CheckoutPayloadResult,
  ReprocessCheckoutResult,
} from "@/source/model/entities/admin/AdminAuditEventEntity";

export interface ICheckoutEventsRepository {
  listEvents(filters: CheckoutEventsFilters, signal?: AbortSignal): Promise<CheckoutEventsPage>;
  getPayload(id: string, reveal: boolean, signal?: AbortSignal): Promise<CheckoutPayloadResult>;
  reprocess(id: string, reason: string, signal?: AbortSignal): Promise<ReprocessCheckoutResult>;
}
