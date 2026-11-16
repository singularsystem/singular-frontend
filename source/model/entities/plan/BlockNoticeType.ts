export type BlockNoticeType =
  | 'quota'
  | 'userLimit'
  | 'featureUnavailable'
  | 'pastDue'
  | 'suspended'
  | 'cancelled'
  | 'none';

export interface PlanBlockEvent {
  type: Exclude<BlockNoticeType, 'none'>;
  status: number;
  errorCode: string;
  message?: string;
  data?: { current: number; max: number };
}
