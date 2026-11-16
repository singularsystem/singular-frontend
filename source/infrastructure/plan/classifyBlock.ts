import type { BlockNoticeType } from '@/source/model/entities/plan/BlockNoticeType';

export interface ParsedBlockBody {
  errorCode?: string;
  message?: string;
  data?: { current: number; max: number };
}

export function classifyBlock(status: number, input?: string | null | ParsedBlockBody): BlockNoticeType {
  const errorCode = typeof input === 'object' && input !== null ? input.errorCode : input;

  if (status === 402 && errorCode === 'PLAN_QUOTA_EXCEEDED') return 'quota';
  if (status === 402 && errorCode === 'USER_LIMIT_EXCEEDED') return 'userLimit';
  if (status === 403) {
    switch (errorCode) {
      case 'PLAN_FEATURE_UNAVAILABLE':
        return 'featureUnavailable';
      case 'SUBSCRIPTION_PAST_DUE':
        return 'pastDue';
      case 'SUBSCRIPTION_SUSPENDED':
        return 'suspended';
      case 'SUBSCRIPTION_CANCELLED':
        return 'cancelled';
    }
  }
  return 'none';
}

export async function parseBlockBody(response: Response): Promise<ParsedBlockBody | null> {
  try {
    const text = await response.text();
    if (!text || !text.trim()) return null;
    const json = JSON.parse(text);
    if (!json || typeof json !== 'object') return null;

    const errorCode = typeof json.errorCode === 'string' ? json.errorCode : undefined;
    const message = typeof json.message === 'string' ? json.message : undefined;

    let data: { current: number; max: number } | undefined = undefined;
    if (json.data && typeof json.data === 'object') {
      const current = typeof json.data.current === 'number' ? json.data.current : undefined;
      const max = typeof json.data.max === 'number' ? json.data.max : undefined;
      if (current !== undefined && max !== undefined) {
        data = { current, max };
      }
    }

    return { errorCode, message, data };
  } catch {
    return null;
  }
}
