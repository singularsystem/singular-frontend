"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  firstAccessRepository,
  type IFirstAccessRepository,
} from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";
import type {
  FirstAccessSubmissionStatus,
  PasswordRuleId,
} from "@/source/model/entities/first-access/FirstAccessTypes";
import { parseFirstAccessLinkParams } from "@/source/view-model/first-access/parseFirstAccessLinkParams";
import { validatePasswordRule } from "@/source/view-model/first-access/validatePasswordRule";
import { passwordsMatch } from "@/source/view-model/first-access/passwordsMatch";
import { classifyFirstAccessResponse } from "@/source/view-model/first-access/classifyFirstAccessResponse";
import { saveInitialLoginEmail } from "@/source/view-model/login/initialLoginEmail";

export type ResetPasswordLinkStatus = "complete" | "incomplete" | "absent";

export interface UseResetPasswordViewModelOptions {
  repository?: Pick<IFirstAccessRepository, "resetPasswordWithToken">;
  redirectDelayMs?: number;
  debounceMs?: number;
}

export function useResetPasswordViewModel(
  options?: UseResetPasswordViewModelOptions
) {
  const repository = options?.repository ?? firstAccessRepository;
  const redirectDelayMs = options?.redirectDelayMs ?? 1500;
  const debounceMs = options?.debounceMs ?? 200;

  const router = useRouter();
  const searchParams = useSearchParams();

  // Lê token e email uma única vez em memória (Link_Em_Memoria)
  const initializedRef = useRef(false);
  const memoryLinkRef = useRef<{ token: string; email: string } | null>(null);
  const linkStatusRef = useRef<ResetPasswordLinkStatus>("absent");

  if (!initializedRef.current) {
    initializedRef.current = true;
    const parsed = parseFirstAccessLinkParams(searchParams);
    linkStatusRef.current = parsed.status;
    if (parsed.status === "complete") {
      memoryLinkRef.current = { token: parsed.token, email: parsed.email };
    } else {
      memoryLinkRef.current = null;
    }
  }

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [debouncedPassword, setDebouncedPassword] = useState("");
  const [debouncedConfirm, setDebouncedConfirm] = useState("");
  const [submission, setSubmission] =
    useState<FirstAccessSubmissionStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Limpa URL sem desmontar e sem descartar Link_Em_Memoria (Req 2.1, 2.6, 9.18)
  useEffect(() => {
    const hasQueryParams =
      searchParams?.get("token") !== null ||
      searchParams?.get("email") !== null;
    if (hasQueryParams) {
      router.replace("/recuperar-senha/redefinir");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedPassword(newPassword);
      setDebouncedConfirm(confirmPassword);
    }, debounceMs);
    return () => clearTimeout(t);
  }, [newPassword, confirmPassword, debounceMs]);

  const immediateValidation = useMemo(
    () => validatePasswordRule(newPassword),
    [newPassword]
  );
  const immediateMatch = useMemo(
    () => passwordsMatch(newPassword, confirmPassword),
    [newPassword, confirmPassword]
  );

  const debouncedValidation = useMemo(
    () => validatePasswordRule(debouncedPassword),
    [debouncedPassword]
  );
  const failedRules: PasswordRuleId[] =
    debouncedPassword.length > 0 ? debouncedValidation.failedRules : [];
  const showPasswordMismatchError =
    debouncedPassword.length > 0 &&
    debouncedConfirm.length > 0 &&
    !passwordsMatch(debouncedPassword, debouncedConfirm);

  const canSubmit =
    memoryLinkRef.current !== null &&
    immediateValidation.valid &&
    confirmPassword.length > 0 &&
    immediateMatch &&
    submission !== "submitting" &&
    submission !== "success";

  const handleSubmit = useCallback(async () => {
    if (submittingRef.current || !memoryLinkRef.current) return;

    const validation = validatePasswordRule(newPassword);
    if (!validation.valid || !passwordsMatch(newPassword, confirmPassword)) {
      return;
    }

    submittingRef.current = true;
    setSubmission("submitting");
    setStatusMessage(null);

    try {
      const rawResponse = await repository.resetPasswordWithToken({
        email: memoryLinkRef.current.email,
        token: memoryLinkRef.current.token,
        newPassword,
      });

      const classified = classifyFirstAccessResponse(rawResponse);
      setStatusMessage(classified.message);

      if (classified.state === "success") {
        setSubmission("success");
        saveInitialLoginEmail(memoryLinkRef.current.email);
        redirectTimerRef.current = setTimeout(() => {
          router.push("/login");
        }, redirectDelayMs);
      } else if (classified.state === "token-invalid") {
        setSubmission("token-invalid");
      } else if (classified.state === "password-error") {
        setSubmission("password-error");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setSubmission("network-error");
      }
    } finally {
      submittingRef.current = false;
    }
  }, [confirmPassword, newPassword, redirectDelayMs, repository, router]);

  return {
    linkStatus: linkStatusRef.current,
    linkEmail: memoryLinkRef.current?.email ?? null,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    failedRules,
    showPasswordMismatchError,
    canSubmit,
    submission,
    statusMessage,
    handleSubmit,
  };
}
