import type { TrialQuotaExceededPayload } from "@/source/view-model/plan/trialQuotaError";

type TrialQuotaListener = (payload: TrialQuotaExceededPayload) => void;

const listeners = new Set<TrialQuotaListener>();

export const trialQuotaEvents = {
  subscribe(listener: TrialQuotaListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  emit(payload: TrialQuotaExceededPayload): void {
    listeners.forEach((listener) => {
      try {
        listener(payload);
      } catch (err) {
        console.error("Error in trialQuotaEvents listener", err);
      }
    });
  },
};
