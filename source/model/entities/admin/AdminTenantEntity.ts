import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export type PaidPlanType = Exclude<PlanType, "Publico">;

export interface AdminTenantEntity {
  tenantId: string;
  ownerName: string | null;
  ownerEmail: string | null;
  planType: PlanType;
  status: SubscriptionStatus;
  quotaDocuments: number;
  usedStudents: number;
  maxUsers: number;
  userCount: number;
  startDate: string;
  endDate: string | null;
  subscriptionCreatedAt: string;
  concurrencyStamp: string;
  externalPaymentId?: string | null;
}

export interface AdminTenantListPage {
  items: AdminTenantEntity[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminTenantFilters {
  plan?: PlanType | "";
  status?: SubscriptionStatus | "";
  search?: string;
  page: number;
  pageSize: number;
}

export interface CreateTenantInput {
  email: string;
  buyerName: string;
  planType: PaidPlanType;
  startDate: string;
  endDate: string | null;
  quotaDocuments: number | null;
  maxUsers: number | null;
  reason: string;
}

export interface ChangePlanInput {
  newPlanType: PaidPlanType;
  quotaDocuments: number | null;
  maxUsers: number | null;
  reason: string;
  concurrencyStamp: string;
}

export interface ChangeQuotaInput {
  quotaDocuments: number;
  maxUsers: number;
  reason: string;
  concurrencyStamp: string;
}

export interface ExtendSubscriptionInput {
  newEndDate: string;
  reason: string;
  concurrencyStamp: string;
}

export interface StatusActionInput {
  reason: string;
  concurrencyStamp: string;
  newEndDate?: string | null;
}

export interface AdminOperationResult {
  tenant: AdminTenantEntity;
  quotaExceeded: boolean;
  usedStudents?: number | null;
  quotaLimit?: number | null;
  usersExceeded: boolean;
  userCount?: number | null;
  maxUsersLimit?: number | null;
  subordinatesRetained: boolean;
  subordinateCount?: number | null;
  firstAccessEmailSent: boolean;
}

export class AdminApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly errorCode: string | undefined,
    message: string,
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}
