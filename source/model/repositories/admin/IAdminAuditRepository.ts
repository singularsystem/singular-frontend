import type {
  AdminAuditFilters,
  AdminAuditPage,
} from "@/source/model/entities/admin/AdminAuditEventEntity";

export interface IAdminAuditRepository {
  query(filters: AdminAuditFilters, signal?: AbortSignal): Promise<AdminAuditPage>;
}
