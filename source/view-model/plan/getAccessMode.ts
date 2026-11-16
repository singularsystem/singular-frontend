import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export type AccessMode = 'full' | 'readOnly' | 'blocked';

export function getAccessMode(status?: SubscriptionStatus): AccessMode {
  switch (status) {
    case 'PastDue':
      return 'readOnly';
    case 'Suspended':
    case 'Cancelled':
      return 'blocked';
    default:
      return 'full';
  }
}
