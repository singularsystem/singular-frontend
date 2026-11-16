import { useState, useEffect, useCallback } from 'react';
import type { PlanBlockEvent } from '@/source/model/entities/plan/BlockNoticeType';
import { planEvents } from '@/source/infrastructure/plan/planEvents';

export function usePlanBlockNotice(): {
  notice: PlanBlockEvent | null;
  dismiss: () => void;
} {
  const [notice, setNotice] = useState<PlanBlockEvent | null>(null);

  useEffect(() => {
    const unsubscribe = planEvents.subscribe((event) => {
      setNotice(event);
    });
    return unsubscribe;
  }, []);

  const dismiss = useCallback(() => {
    setNotice(null);
  }, []);

  return { notice, dismiss };
}
