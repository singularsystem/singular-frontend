import { useEffect, useRef, useState } from 'react';
import { useSecureFetch } from '@/hooks/useSecureFetch';
import { GestaoEscolaRepositoryImpl } from '@/source/infrastructure/gestao-escola/GestaoEscolaRepositoryImpl';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import { formatUsersCounter } from '@/source/view-model/plan/formatUsersCounter';

export function shouldFetchSchoolUsers(
  planType: PlanType | undefined,
  roles: readonly string[] | undefined | null,
): boolean {
  if (planType !== 'Empresa') {
    return false;
  }

  return (roles ?? []).some(
    (r) => typeof r === 'string' && r.toLowerCase() === 'schooladmin',
  );
}

export type SchoolUsersSummaryStatus = 'idle' | 'loading' | 'ready' | 'failed';

export interface SchoolUsersSummaryState {
  status: SchoolUsersSummaryStatus;
  used: number;
  max: number;
  label: string;
}

export function useSchoolUsersSummary(
  planType: PlanType | undefined,
  roles: readonly string[] | undefined | null,
): SchoolUsersSummaryState {
  const enabled = shouldFetchSchoolUsers(planType, roles);
  const { secureFetch } = useSecureFetch();
  const secureFetchRef = useRef(secureFetch);
  secureFetchRef.current = secureFetch;

  const [state, setState] = useState<SchoolUsersSummaryState>({
    status: enabled ? 'loading' : 'idle',
    used: 0,
    max: 0,
    label: '',
  });

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'idle', used: 0, max: 0, label: '' });
      return;
    }

    let cancelled = false;
    setState((prev) => ({ ...prev, status: 'loading' }));

    const repo = new GestaoEscolaRepositoryImpl((...args) =>
      secureFetchRef.current(...args),
    );
    repo
      .listUsers({ page: 1, pageSize: 1 })
      .then((res) => {
        if (cancelled) return;
        const used = res.summary?.used ?? 0;
        const max = res.summary?.max ?? 0;
        setState({
          status: 'ready',
          used,
          max,
          label: formatUsersCounter(used, max),
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ status: 'failed', used: 0, max: 0, label: '' });
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return state;
}
