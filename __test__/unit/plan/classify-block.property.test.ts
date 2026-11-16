import * as fc from 'fast-check';
import { classifyBlock } from '@/source/infrastructure/plan/classifyBlock';
import type { BlockNoticeType } from '@/source/model/entities/plan/BlockNoticeType';

describe('Feature: modulo-3-3-frontend-gating, Property 12: classifyBlock devolve o tipo esperado', () => {
  const KNOWN_MAPPINGS: Record<string, BlockNoticeType> = {
    '402:PLAN_QUOTA_EXCEEDED': 'quota',
    '402:USER_LIMIT_EXCEEDED': 'userLimit',
    '403:PLAN_FEATURE_UNAVAILABLE': 'featureUnavailable',
    '403:SUBSCRIPTION_PAST_DUE': 'pastDue',
    '403:SUBSCRIPTION_SUSPENDED': 'suspended',
    '403:SUBSCRIPTION_CANCELLED': 'cancelled',
  };

  test('Property 12: apenas os seis pares mapeados retornam tipo diferente de none', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 599 }),
        fc.option(fc.string(), { nil: undefined }),
        (status, errorCode) => {
          const key = `${status}:${errorCode ?? ''}`;
          const expected = KNOWN_MAPPINGS[key] ?? 'none';

          const result = classifyBlock(status, errorCode);
          expect(result).toBe(expected);

          // Also check object input (ParsedBlockBody)
          const objResult = classifyBlock(status, { errorCode });
          expect(objResult).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('exemplos de pares exatos', () => {
    expect(classifyBlock(402, 'PLAN_QUOTA_EXCEEDED')).toBe('quota');
    expect(classifyBlock(402, 'USER_LIMIT_EXCEEDED')).toBe('userLimit');
    expect(classifyBlock(403, 'PLAN_FEATURE_UNAVAILABLE')).toBe('featureUnavailable');
    expect(classifyBlock(403, 'SUBSCRIPTION_PAST_DUE')).toBe('pastDue');
    expect(classifyBlock(403, 'SUBSCRIPTION_SUSPENDED')).toBe('suspended');
    expect(classifyBlock(403, 'SUBSCRIPTION_CANCELLED')).toBe('cancelled');

    // Negatives
    expect(classifyBlock(403, null)).toBe('none');
    expect(classifyBlock(403, undefined)).toBe('none');
    expect(classifyBlock(403, 'ROLE_FORBIDDEN')).toBe('none');
    expect(classifyBlock(402, 'UNKNOWN_ERROR')).toBe('none');
    expect(classifyBlock(500, 'PLAN_QUOTA_EXCEEDED')).toBe('none');
    expect(classifyBlock(200, 'PLAN_FEATURE_UNAVAILABLE')).toBe('none');
  });
});
