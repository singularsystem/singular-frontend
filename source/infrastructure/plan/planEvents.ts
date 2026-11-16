import type { PlanBlockEvent } from '@/source/model/entities/plan/BlockNoticeType';

type Listener = (e: PlanBlockEvent) => void;

const listeners = new Set<Listener>();

export const planEvents = {
  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  emit(e: PlanBlockEvent): void {
    listeners.forEach((l) => {
      try {
        l(e);
      } catch (err) {
        console.error('Error in planEvents listener', err);
      }
    });
  },
};
