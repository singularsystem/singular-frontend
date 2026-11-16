import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import { useSecureFetch } from '@/hooks/useSecureFetch';
import { planEvents } from '@/source/infrastructure/plan/planEvents';
import type { PlanBlockEvent } from '@/source/model/entities/plan/BlockNoticeType';

const mockLogout = jest.fn().mockResolvedValue(undefined);
const mockPush = jest.fn();

jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    token: 'test-token',
    logout: mockLogout,
  }),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

function createMockResponse(bodyText: string, status: number) {
  const createInstance = () => {
    let consumed = false;
    return {
      status,
      clone() {
        return createInstance();
      },
      async text() {
        if (consumed) {
          throw new TypeError('Already read');
        }
        consumed = true;
        return bodyText;
      },
      async json() {
        const txt = await this.text();
        return JSON.parse(txt);
      },
    };
  };
  return createInstance();
}

describe('Feature: modulo-3-3-frontend-gating, Property 13: useSecureFetch emite o evento certo e preserva a resposta', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockLogout.mockClear();
    mockPush.mockClear();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  const MAPPED_BLOCKS: Record<string, 'quota' | 'userLimit' | 'featureUnavailable' | 'pastDue' | 'suspended' | 'cancelled'> = {
    '402:PLAN_QUOTA_EXCEEDED': 'quota',
    '402:USER_LIMIT_EXCEEDED': 'userLimit',
    '403:PLAN_FEATURE_UNAVAILABLE': 'featureUnavailable',
    '403:SUBSCRIPTION_PAST_DUE': 'pastDue',
    '403:SUBSCRIPTION_SUSPENDED': 'suspended',
    '403:SUBSCRIPTION_CANCELLED': 'cancelled',
  };

  test('Property 13: para qualquer 402 ou 403, preserva o body, não lança na leitura e emite sse classifyBlock != none', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(402, 403),
        fc.oneof(
          // Case 1: Known mapped error code with JSON
          fc.constantFrom(
            'PLAN_QUOTA_EXCEEDED',
            'USER_LIMIT_EXCEEDED',
            'PLAN_FEATURE_UNAVAILABLE',
            'SUBSCRIPTION_PAST_DUE',
            'SUBSCRIPTION_SUSPENDED',
            'SUBSCRIPTION_CANCELLED'
          ).map((code) => JSON.stringify({ success: false, errorCode: code, message: `Msg for ${code}`, data: { current: 5, max: 10 } })),
          // Case 2: Unknown error code with JSON
          fc.string().map((code) => JSON.stringify({ success: false, errorCode: `OTHER_${code}`, message: 'Other' })),
          // Case 3: JSON without errorCode
          fc.record({ success: fc.boolean(), message: fc.string() }).map((obj) => JSON.stringify(obj)),
          // Case 4: Non-JSON raw text or empty
          fc.constant(''),
          fc.constant('<html><body>502 Bad Gateway</body></html>'),
          fc.constant('Plain error message')
        ),
        async (status, responseBody) => {
          let emittedEvent: PlanBlockEvent | null = null;
          const unsubscribe = planEvents.subscribe((e) => {
            emittedEvent = e;
          });

          // Mock global.fetch with createMockResponse
          global.fetch = jest.fn().mockImplementation(() =>
            Promise.resolve(createMockResponse(responseBody, status) as unknown as Response)
          );

          try {
            const { result } = renderHook(() => useSecureFetch());
            let res: Response | undefined;

            await act(async () => {
              res = await result.current.secureFetch('/api/test');
            });

            expect(res).toBeDefined();
            expect(res!.status).toBe(status);

            // Verify body is still readable in full and equals responseBody
            const bodyText = await res!.text();
            expect(bodyText).toBe(responseBody);

            // Determine if an event should have been emitted
            let expectedErrorCode: string | undefined;
            try {
              const parsed = JSON.parse(responseBody);
              expectedErrorCode = parsed.errorCode;
            } catch {
              // not JSON
            }

            const key = `${status}:${expectedErrorCode ?? ''}`;
            const expectedType = MAPPED_BLOCKS[key];

            if (expectedType && expectedErrorCode) {
              expect(emittedEvent).not.toBeNull();
              expect(emittedEvent!.type).toBe(expectedType);
              expect(emittedEvent!.errorCode).toBe(expectedErrorCode);
              expect(emittedEvent!.status).toBe(status);
            } else {
              expect(emittedEvent).toBeNull();
            }
          } finally {
            unsubscribe();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('401 provoca logout e redireciona', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      createMockResponse(JSON.stringify({ message: 'Unauthorized' }), 401) as unknown as Response
    );

    const { result } = renderHook(() => useSecureFetch());

    await expect(
      act(async () => {
        await result.current.secureFetch('/api/protected');
      })
    ).rejects.toThrow('Sessão expirada. Faça login novamente.');

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  test('403 de role sem errorCode não emite e retorna resposta normal', async () => {
    let emitted = false;
    const unsubscribe = planEvents.subscribe(() => {
      emitted = true;
    });

    global.fetch = jest.fn().mockResolvedValue(
      createMockResponse(JSON.stringify({ success: false, message: 'Forbidden' }), 403) as unknown as Response
    );

    const { result } = renderHook(() => useSecureFetch());
    let res: Response | undefined;

    await act(async () => {
      res = await result.current.secureFetch('/api/admin-only');
    });

    expect(res).toBeDefined();
    expect(res!.status).toBe(403);
    expect(emitted).toBe(false);

    unsubscribe();
  });
});
