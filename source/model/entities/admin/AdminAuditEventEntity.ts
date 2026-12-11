export interface AdminAuditEventEntity {
  id: string;
  occurredAtUtc: string;
  actorUserId: string;
  actorEmail: string;
  tenantId: string;
  action: string;
  beforeJson: string | null;
  afterJson: string | null;
  reason: string;
  correlationId: string;
}

export interface AdminAuditPage {
  items: AdminAuditEventEntity[];
  total: number;
  page: number;
  pageSize: number;
  retentionPolicy: string;
}

export interface AdminAuditFilters {
  tenantId?: string;
  actorUserId?: string;
  action?: string;
  fromUtc?: string;
  toUtc?: string;
  page: number;
  pageSize: number;
}

export interface CheckoutDiagnosticEntry {
  id: string;
  timestampUtc: string;
  category: string;
  action: string;
  logLevel: string;
  message: string;
}

export interface CheckoutEventItem {
  id: string;
  gateway: string;
  externalOrderId: string;
  eventType: string;
  receivedAtUtc: string;
  sourceIp: string | null;
  result: string;
  processingStatus: string;
  hangfireJobId: string | null;
  processedAtUtc: string | null;
  failureReason: string | null;
  diagnostics: CheckoutDiagnosticEntry[];
}

export interface CheckoutEventsPage {
  page: number;
  pageSize: number;
  totalCount: number;
  items: CheckoutEventItem[];
}

export interface CheckoutEventsFilters {
  fromUtc?: string;
  toUtc?: string;
  gateway?: string;
  externalOrderId?: string;
  status?: string;
  page: number;
  pageSize: number;
}

export interface CheckoutPayloadResult {
  auditEventId: string;
  gateway: string;
  externalOrderId: string;
  eventType: string;
  piiRevealed: boolean;
  payload: string;
}

export interface ReprocessCheckoutResult {
  auditEventId: string;
  jobId: string;
}
