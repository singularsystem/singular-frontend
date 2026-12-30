import { env } from "@/source/infrastructure/common/config/env";
import { buildAuthHeaders } from "@/lib/auth-headers";
import type {
  ApiResponseEnvelope,
  CompleteFirstAccessErrorData,
  CompleteFirstAccessRequestDTO,
  FirstAccessResendRequestDTO,
  ForgotPasswordRequestDTO,
  RawFirstAccessApiResponse,
  ResendEmailApiResult,
  ResetPasswordWithTokenRequestDTO,
} from "@/source/model/entities/first-access/FirstAccessTypes";

export const FIRST_ACCESS_TIMEOUT_MS = 30_000;

export interface AuthenticatedPasswordResetDTO {
  id: string;
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface AuthenticatedPasswordResetResponse {
  status?: number;
  ok: boolean;
  message: string;
  token?: string;
  tokenExpiration?: string;
  networkError?: boolean;
  timeout?: boolean;
}

export interface CheckoutReturnMeResult {
  ok: boolean;
  status?: number;
  planType?: string;
  planStatus?: string;
  networkError?: boolean;
}

export interface IFirstAccessRepository {
  completeFirstAccess(
    dto: CompleteFirstAccessRequestDTO
  ): Promise<RawFirstAccessApiResponse>;
  resendFirstAccess(
    dto: FirstAccessResendRequestDTO
  ): Promise<ResendEmailApiResult>;
  forgotPassword(
    dto: ForgotPasswordRequestDTO
  ): Promise<ResendEmailApiResult>;
  resetPasswordWithToken(
    dto: ResetPasswordWithTokenRequestDTO
  ): Promise<RawFirstAccessApiResponse>;
  resetPasswordAuthenticated(
    token: string,
    dto: AuthenticatedPasswordResetDTO
  ): Promise<AuthenticatedPasswordResetResponse>;
  fetchMeStatus(token: string): Promise<CheckoutReturnMeResult>;
}

function parseRetryAfterSeconds(headerValue: string | null): number {
  if (!headerValue) return 60;
  const parsed = Number.parseInt(headerValue.trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 60;
  return Math.min(parsed, 3600);
}

export class FirstAccessRepositoryImpl implements IFirstAccessRepository {
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(
    fetchImpl?: typeof fetch,
    timeoutMs: number = FIRST_ACCESS_TIMEOUT_MS
  ) {
    this.fetchImpl =
      fetchImpl ??
      ((input: RequestInfo | URL, init?: RequestInit) =>
        globalThis.fetch(input, init));
    this.timeoutMs = timeoutMs;
  }

  private buildUrl(path: string): string {
    const base = env.apiUrl.replace(/\/+$/, "");
    return `${base}${path}`;
  }

  private async postJsonWithTimeout(
    path: string,
    payload: unknown,
    extraHeaders?: Record<string, string>,
    method: "POST" | "PUT" = "POST"
  ): Promise<{
    response?: Response;
    timeout?: boolean;
    networkError?: boolean;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(this.buildUrl(path), {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...extraHeaders,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      return { response };
    } catch (err: unknown) {
      const isAbort =
        err instanceof Error && err.name === "AbortError";
      return isAbort ? { timeout: true } : { networkError: true };
    } finally {
      clearTimeout(timer);
    }
  }

  private async submitTokenPasswordEndpoint(
    path: string,
    payload: { email: string; token: string; newPassword: string }
  ): Promise<RawFirstAccessApiResponse> {
    const { response, timeout, networkError } = await this.postJsonWithTimeout(
      path,
      payload
    );

    if (timeout) {
      return { timeout: true };
    }
    if (networkError || !response) {
      return { networkError: true };
    }

    let body: ApiResponseEnvelope<CompleteFirstAccessErrorData> | null = null;
    try {
      body =
        (await response.json()) as ApiResponseEnvelope<CompleteFirstAccessErrorData>;
    } catch {
      body = null;
    }

    return {
      status: response.status,
      body,
    };
  }

  async completeFirstAccess(
    dto: CompleteFirstAccessRequestDTO
  ): Promise<RawFirstAccessApiResponse> {
    return this.submitTokenPasswordEndpoint(
      "/api/v1/users/complete-first-access",
      dto
    );
  }

  async resetPasswordWithToken(
    dto: ResetPasswordWithTokenRequestDTO
  ): Promise<RawFirstAccessApiResponse> {
    return this.submitTokenPasswordEndpoint(
      "/api/v1/users/reset-password-with-token",
      dto
    );
  }

  private async submitPublicEmailEndpoint(
    path: string,
    email: string,
    defaultSuccessMessage: string
  ): Promise<ResendEmailApiResult> {
    const { response, timeout, networkError } = await this.postJsonWithTimeout(
      path,
      { email: email.trim() }
    );

    if (timeout || networkError || !response) {
      return {
        outcome: "error",
        message:
          "Não foi possível concluir o pedido agora. Verifique sua conexão e tente novamente.",
      };
    }

    if (response.status === 429) {
      const retryAfterSeconds = parseRetryAfterSeconds(
        response.headers.get("Retry-After")
      );
      const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
      return {
        outcome: "rate-limited",
        retryAfterSeconds,
        message: `Muitas solicitações para este e-mail. Aguarde ${minutes} ${
          minutes === 1 ? "minuto" : "minutos"
        } e tente novamente.`,
      };
    }

    let body: ApiResponseEnvelope | null = null;
    try {
      body = (await response.json()) as ApiResponseEnvelope;
    } catch {
      body = null;
    }

    if (response.status === 200) {
      return {
        outcome: "success",
        message: defaultSuccessMessage,
      };
    }

    const usableMessage =
      typeof body?.message === "string" && body.message.trim().length > 0
        ? body.message.trim()
        : "Não foi possível concluir o pedido. Verifique o e-mail informado e tente novamente.";

    return {
      outcome: "error",
      message: usableMessage,
    };
  }

  async resendFirstAccess(
    dto: FirstAccessResendRequestDTO
  ): Promise<ResendEmailApiResult> {
    return this.submitPublicEmailEndpoint(
      "/api/v1/users/first-access/resend",
      dto.email,
      "Se existir uma conta aguardando primeiro acesso para este e-mail, enviaremos um novo link."
    );
  }

  async forgotPassword(
    dto: ForgotPasswordRequestDTO
  ): Promise<ResendEmailApiResult> {
    return this.submitPublicEmailEndpoint(
      "/api/v1/users/forgot-password",
      dto.email,
      "Se existir uma conta ativa para este e-mail, enviaremos um link para redefinir sua senha."
    );
  }

  async resetPasswordAuthenticated(
    token: string,
    dto: AuthenticatedPasswordResetDTO
  ): Promise<AuthenticatedPasswordResetResponse> {
    const { response, timeout, networkError } = await this.postJsonWithTimeout(
      "/api/v1/users/reset-password",
      dto,
      buildAuthHeaders(token),
      "PUT"
    );

    if (timeout) {
      return {
        ok: false,
        timeout: true,
        message:
          "A solicitação demorou mais que o esperado. Tente novamente em instantes.",
      };
    }

    if (networkError || !response) {
      return {
        ok: false,
        networkError: true,
        message:
          "Não foi possível conectar ao servidor. Tente novamente em instantes.",
      };
    }

    let body: ApiResponseEnvelope<{ token?: string; tokenExpiration?: string }> | null = null;
    try {
      body = (await response.json()) as ApiResponseEnvelope<{ token?: string; tokenExpiration?: string }>;
    } catch {
      body = null;
    }

    if (response.ok && body?.success !== false) {
      return {
        ok: true,
        status: response.status,
        message: body?.message || "Sua senha foi atualizada com sucesso.",
        token: body?.data?.token,
        tokenExpiration: body?.data?.tokenExpiration,
      };
    }

    return {
      ok: false,
      status: response.status,
      message:
        body?.message ||
        "Não foi possível atualizar a senha. Tente novamente.",
    };
  }

  async fetchMeStatus(token: string): Promise<CheckoutReturnMeResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(this.buildUrl("/api/v1/users/me"), {
        method: "GET",
        credentials: "include",
        headers: buildAuthHeaders(token, {
          "Content-Type": "application/json",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        return { ok: false, status: response.status };
      }

      const json = (await response.json()) as ApiResponseEnvelope<{
        planType?: string;
        planStatus?: string;
      }>;

      return {
        ok: true,
        status: response.status,
        planType: json?.data?.planType,
        planStatus: json?.data?.planStatus,
      };
    } catch {
      return { ok: false, networkError: true };
    } finally {
      clearTimeout(timer);
    }
  }
}

export const firstAccessRepository = new FirstAccessRepositoryImpl();
