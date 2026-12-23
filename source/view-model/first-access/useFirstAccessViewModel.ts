"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { isAdmin, isSecretary } from "@/source/infrastructure/common/config/roles";
import {
  firstAccessRepository,
  type IFirstAccessRepository,
} from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";
import type {
  FirstAccessSubmissionStatus,
  PasswordRuleId,
} from "@/source/model/entities/first-access/FirstAccessTypes";
import { saveInitialLoginEmail } from "@/source/view-model/login/initialLoginEmail";
import { parseFirstAccessLinkParams } from "./parseFirstAccessLinkParams";
import { decideFirstAccessMode } from "./decideFirstAccessMode";
import { validatePasswordRule } from "./validatePasswordRule";
import { passwordsMatch } from "./passwordsMatch";
import { emailsMatch } from "./emailsMatch";
import { classifyFirstAccessResponse } from "./classifyFirstAccessResponse";

export type EffectiveFirstAccessViewMode =
  | "loading-auth"
  | "link"
  | "forced-change"
  | "incomplete"
  | "invalid"
  | "redirect-dashboard";

export interface FirstAccessMemoryLink {
  token: string;
  email: string;
}

export interface UseFirstAccessViewModelOptions {
  repository?: IFirstAccessRepository;
  redirectDelayMs?: number;
  debounceMs?: number;
}

export function useFirstAccessViewModel(
  options?: UseFirstAccessViewModelOptions
) {
  const repository = options?.repository ?? firstAccessRepository;
  const redirectDelayMs = options?.redirectDelayMs ?? 1500;
  const debounceMs = options?.debounceMs ?? 200;

  const router = useRouter();
  const searchParams = useSearchParams();
  const { token: authToken, user, isAuthenticated, isLoading, logout, fetchUser, login } =
    useAuth();

  // Lê os parâmetros da URL uma única vez na montagem (Link_Em_Memoria)
  const initializedRef = useRef(false);
  const memoryLinkRef = useRef<FirstAccessMemoryLink | null>(null);
  const initialParseStatusRef = useRef<"complete" | "incomplete" | "absent">(
    "absent"
  );

  if (!initializedRef.current) {
    initializedRef.current = true;
    const parsed = parseFirstAccessLinkParams(searchParams);
    initialParseStatusRef.current = parsed.status;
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
  const [sessionExpiredError, setSessionExpiredError] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mismatchResolved, setMismatchResolved] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<
    "password" | "issuer-profile"
  >("password");
  const [onboardingRoles, setOnboardingRoles] = useState<string[]>([]);

  const submittingRef = useRef(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Limpa parâmetros sensíveis da barra de endereço sem desmontar a página (Req 2.1, 2.6)
  useEffect(() => {
    const hasQueryParams =
      searchParams?.get("token") !== null ||
      searchParams?.get("email") !== null;
    if (hasQueryParams) {
      router.replace("/primeiro-acesso");
    }
    // Executa uma única vez ao montar para limpar os parâmetros lidos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Debounce de 200 ms para mensagens de validação (Req 1.4, 1.5)
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedPassword(newPassword);
      setDebouncedConfirm(confirmPassword);
    }, debounceMs);
    return () => clearTimeout(t);
  }, [newPassword, confirmPassword, debounceMs]);

  const hasCompleteLink = memoryLinkRef.current !== null;

  const baseMode = decideFirstAccessMode({
    hasCompleteLink,
    isLoading,
    isAuthenticated,
    mustChangePassword: Boolean(user?.mustChangePassword),
  });

  const mode: EffectiveFirstAccessViewMode = useMemo(() => {
    if (
      !hasCompleteLink &&
      initialParseStatusRef.current === "incomplete" &&
      !isLoading
    ) {
      return "incomplete";
    }
    return baseMode;
  }, [baseMode, hasCompleteLink, isLoading]);

  // Redireciona ao dashboard quando já autenticado sem mustChangePassword e sem link (Req 1.12, 3.7)
  // Exceto quando o usuário acabou de avançar para a etapa 2 do onboarding de perfil PDF
  useEffect(() => {
    if (mode === "redirect-dashboard" && onboardingStep !== "issuer-profile") {
      router.replace("/dashboard");
    }
  }, [mode, onboardingStep, router]);

  // Conta divergente no Modo_Link (Req 3.3, 3.6)
  const accountMismatch = useMemo(() => {
    if (mode !== "link" || !memoryLinkRef.current || mismatchResolved) {
      return null;
    }
    if (!isAuthenticated || !user?.email) {
      return null;
    }
    if (emailsMatch(user.email, memoryLinkRef.current.email)) {
      return null;
    }
    return {
      sessionEmail: user.email,
      linkEmail: memoryLinkRef.current.email,
    };
  }, [isAuthenticated, mismatchResolved, mode, user?.email]);

  const handleLogoutAndContinue = useCallback(async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await Promise.resolve(logout());
      setMismatchResolved(true);
    } catch {
      setLogoutError(
        "Não foi possível encerrar a sessão atual. Tente novamente."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout]);

  const immediatePasswordValidation = useMemo(
    () => validatePasswordRule(newPassword),
    [newPassword]
  );
  const immediatePasswordsMatch = useMemo(
    () => passwordsMatch(newPassword, confirmPassword),
    [newPassword, confirmPassword]
  );

  const debouncedValidation = useMemo(
    () => validatePasswordRule(debouncedPassword),
    [debouncedPassword]
  );
  const showPasswordMismatchError =
    debouncedPassword.length > 0 &&
    debouncedConfirm.length > 0 &&
    !passwordsMatch(debouncedPassword, debouncedConfirm);

  const failedRules: PasswordRuleId[] =
    debouncedPassword.length > 0 ? debouncedValidation.failedRules : [];

  const canSubmit =
    immediatePasswordValidation.valid &&
    confirmPassword.length > 0 &&
    immediatePasswordsMatch &&
    submission !== "submitting" &&
    submission !== "success";

  const handleSubmit = useCallback(async () => {
    if (submittingRef.current) return;

    const validation = validatePasswordRule(newPassword);
    if (!validation.valid || !passwordsMatch(newPassword, confirmPassword)) {
      return;
    }

    submittingRef.current = true;
    setSubmission("submitting");
    setStatusMessage(null);
    setSessionExpiredError(false);

    try {
      if (mode === "link" && memoryLinkRef.current) {
        const rawResponse = await repository.completeFirstAccess({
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
      } else if (mode === "forced-change") {
        if (!authToken || !user?.id) {
          setSessionExpiredError(true);
          setSubmission("idle");
          setStatusMessage(
            "Sua sessão expirou. Faça login novamente para continuar."
          );
          return;
        }

        const res = await repository.resetPasswordAuthenticated(authToken, {
          id: user.id,
          currentPassword: "",
          newPassword,
          confirmNewPassword: confirmPassword,
        });

        if (res.status === 401) {
          setSessionExpiredError(true);
          setSubmission("idle");
          setStatusMessage(
            "Sua sessão expirou. Entre novamente para definir sua nova senha."
          );
          return;
        }

        if (res.ok) {
          setSubmission("success");
          setStatusMessage(res.message);
          const roles = user.roles ?? [];
          if (res.token && res.tokenExpiration) {
            login(res.token, res.tokenExpiration, user);
          } else {
            await fetchUser(authToken);
          }
          if (isAdmin(roles) || isSecretary(roles)) {
            router.replace("/dashboard");
          } else {
            setOnboardingRoles(roles);
            setOnboardingStep("issuer-profile");
          }
        } else if (res.networkError || res.timeout || (res.status && res.status >= 500)) {
          setSubmission("network-error");
          setStatusMessage(res.message);
        } else {
          setSubmission("password-error");
          setStatusMessage(res.message);
          setNewPassword("");
          setConfirmPassword("");
        }
      }
    } finally {
      submittingRef.current = false;
    }
  }, [
    authToken,
    confirmPassword,
    fetchUser,
    login,
    mode,
    newPassword,
    redirectDelayMs,
    repository,
    router,
    user,
    user?.id,
    user?.roles,
  ]);

  return {
    mode,
    linkEmail: memoryLinkRef.current?.email ?? null,
    accountMismatch,
    logoutError,
    isLoggingOut,
    handleLogoutAndContinue,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    failedRules,
    showPasswordMismatchError,
    canSubmit,
    submission,
    statusMessage,
    sessionExpiredError,
    onboardingStep,
    onboardingRoles: onboardingRoles.length > 0 ? onboardingRoles : (user?.roles ?? []),
    authToken,
    userFullName: user?.fullName ?? "",
    completeOnboarding: () => router.replace("/dashboard"),
    handleSubmit,
  };
}
