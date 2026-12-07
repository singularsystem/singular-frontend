"use client";

import { useCallback, useState } from "react";
import {
  firstAccessRepository,
  type IFirstAccessRepository,
} from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";

export interface ForgotPasswordFeedback {
  type: "success" | "rate-limited" | "error";
  message: string;
}

export function useForgotPasswordViewModel(
  repository: Pick<IFirstAccessRepository, "forgotPassword"> = firstAccessRepository
) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<ForgotPasswordFeedback | null>(null);

  const submit = useCallback(async () => {
    if (isSubmitting || email.trim().length === 0) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await repository.forgotPassword({ email });
      setFeedback({
        type: result.outcome,
        message: result.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [email, isSubmitting, repository]);

  return {
    email,
    setEmail,
    isSubmitting,
    feedback,
    submit,
  };
}
