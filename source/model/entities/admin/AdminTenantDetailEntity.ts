import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";
import type { AdminTenantEntity } from "./AdminTenantEntity";
import type { AdminAuditEventEntity } from "./AdminAuditEventEntity";

export interface PlanSubscriptionHistoryItem {
  id: string;
  planType: PlanType;
  status: SubscriptionStatus;
  quotaDocuments: number;
  maxUsers: number;
  startDate: string;
  endDate: string | null;
  createdAt: string;
}

export interface TenantUserSummary {
  userId: string;
  fullName: string;
  email: string;
  roles: string[];
  isActive: boolean;
  createdAt: string;
}

export interface AdminProfessionalConfig {
  psychologistEnabled: boolean;
  psychopedagogueEnabled: boolean;
  socialWorkEnabled: boolean;
}

export interface UpdateAdminProfessionalConfigInput extends AdminProfessionalConfig {
  reason: string;
}

export interface AdminTenantDetailEntity {
  current: AdminTenantEntity;
  history: PlanSubscriptionHistoryItem[];
  professionalConfig: AdminProfessionalConfig;
  users: TenantUserSummary[];
  recentAuditEvents: AdminAuditEventEntity[];
}
