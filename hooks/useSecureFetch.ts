"use client";
export const dynamic = "force-dynamic";
import { useAuth } from "@/contexts/auth-context";
import { buildAuthHeaders } from "@/lib/auth-headers";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";
import { classifyBlock, parseBlockBody } from "@/source/infrastructure/plan/classifyBlock";
import { planEvents } from "@/source/infrastructure/plan/planEvents";
import { trialQuotaEvents } from "@/source/infrastructure/plan/trialQuotaEvents";
import { parseTrialQuotaExceededBody } from "@/source/view-model/plan/trialQuotaError";

type SecureFetchOptions = RequestInit & {
  auth?: boolean;
};

export function useSecureFetch() {
  let token: string | null = null;
  let logout: () => Promise<void> | void = () => {};
  try {
    const auth = useAuth();
    token = auth.token;
    logout = auth.logout;
  } catch {
    // Fallback when outside AuthProvider (e.g., isolated unit tests)
  }

  let router: any = null;
  try {
    router = useRouter();
  } catch {
    // Fallback when outside Next.js Router context
  }

  const hasLoggedOutRef = useRef(false);

  const secureFetch = useCallback(
    async (input: RequestInfo | URL, options: SecureFetchOptions = {}) => {
      const controller = new AbortController();
      const signal = options.signal ?? controller.signal;

      const headers: Record<string, string> =
        options.auth !== false
          ? buildAuthHeaders(token, options.headers as Record<string, string>)
          : { ...(options.headers as Record<string, string>) };

      try {
        const response = await fetch(input, {
          ...options,
          credentials: options.credentials ?? "include",
          headers,
          signal,
        });

        if (response.status === 401 && !hasLoggedOutRef.current) {
          hasLoggedOutRef.current = true;
          await logout();

          if (window.location.pathname !== "/login") {
            router.push("/login");
          }

          throw new Error("Sessão expirada. Faça login novamente.");
        }

        if (response.status === 402 || response.status === 403) {
          try {
            const cloned = response.clone();
            const rawText = await cloned.text();
            if (rawText && rawText.trim()) {
              const rawJson = JSON.parse(rawText);
              const trialQuota = parseTrialQuotaExceededBody(
                response.status,
                rawJson
              );
              if (trialQuota) {
                // Req 2.4: TRIAL_QUOTA_EXCEEDED exibe aviso próprio sem abrir o modal de upgrade
                trialQuotaEvents.emit(trialQuota);
              } else {
                const parsed = await parseBlockBody(response.clone());
                const noticeType = classifyBlock(response.status, parsed);
                if (noticeType !== "none" && parsed?.errorCode) {
                  planEvents.emit({
                    type: noticeType,
                    status: response.status,
                    errorCode: parsed.errorCode,
                    message: parsed.message,
                    data: parsed.data,
                  });
                }
              }
            }
          } catch {
            // Non-blocking: swallow error to not interfere with response reading
          }
        }

        return response;
      } catch (err) {
        if (err instanceof TypeError) {
          throw new Error("Erro de conexão com o servidor. Verifique sua internet e tente novamente.");
        }
        throw err;
      }
    },
    [token, logout, router]
  );

  return { secureFetch };
}
