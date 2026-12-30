import { isAdmin } from "@/source/infrastructure/common/config/roles";
import type { StandardizedErrorBody } from "@/source/model/entities/neckbook/NeckbookEntity";

export const DEFAULT_NECKBOOK_API_URL = "https://api.neckbook.com.br";
export const PROXY_TIMEOUT_MS = 30_000;

export interface ServerEnvLike {
  NECKBOOK_API_URL?: string;
  NECKBOOK_ADMIN_KEY?: string;
  NEXT_PUBLIC_API_URL?: string;
  NEXT_PUBLIC_ENABLE_NECKBOOK?: string;
}

const SAFE_PATH_SEGMENT_REGEX = /^[A-Za-z0-9_-]{1,128}$/;

export function isNeckbookProxyEnabled(
  env: ServerEnvLike = process.env as ServerEnvLike,
): boolean {
  return env?.NEXT_PUBLIC_ENABLE_NECKBOOK === "true";
}

export function isValidPathSegment(segment: string): boolean {
  return typeof segment === "string" && SAFE_PATH_SEGMENT_REGEX.test(segment);
}

export function validatePathSegments(...segments: string[]): Response | null {
  for (const segment of segments) {
    if (!isValidPathSegment(segment)) {
      return jsonResponse(
        {
          code: "INVALID_PATH_PARAMETER",
          message: "Parâmetro de rota inválido",
          details: null,
        },
        400,
      );
    }
  }
  return null;
}

export interface AuthenticatedCaller {
  id?: string;
  email?: string;
  roles: string[];
}

export type CallerResolver = (
  token: string,
  req: Request,
) => Promise<AuthenticatedCaller | null> | AuthenticatedCaller | null;

export interface ForwardOptions {
  env?: ServerEnvLike;
  fetchImpl?: typeof fetch;
  resolveCaller?: CallerResolver;
  timeoutMs?: number;
}

let customCallerResolver: CallerResolver | null = null;

export function setCallerResolverForTests(resolver: CallerResolver | null): void {
  customCallerResolver = resolver;
}

export function resolveBaseUrl(
  env: ServerEnvLike = process.env as ServerEnvLike,
): string {
  const raw = env?.NECKBOOK_API_URL;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  return DEFAULT_NECKBOOK_API_URL;
}

export function readServerAdminKey(
  env: ServerEnvLike = process.env as ServerEnvLike,
): string | null {
  const raw = env?.NECKBOOK_ADMIN_KEY;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  return null;
}

export async function defaultResolveCaller(
  token: string,
  _req: Request,
  env: ServerEnvLike = process.env as ServerEnvLike,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = PROXY_TIMEOUT_MS,
): Promise<AuthenticatedCaller | null> {
  const apiBase = env?.NEXT_PUBLIC_API_URL?.trim();
  if (!apiBase) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${apiBase.replace(/\/+$/, "")}/api/v1/users/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      return null;
    }
    const json = (await response.json()) as Record<string, unknown>;
    const userData = (json.data ?? json) as Record<string, unknown>;
    const rawRoles = userData?.roles;
    if (!Array.isArray(rawRoles)) {
      return null;
    }
    return {
      id: typeof userData.id === "string" ? userData.id : undefined,
      email: typeof userData.email === "string" ? userData.email : undefined,
      roles: rawRoles.map((r) => String(r)),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function jsonResponse(body: StandardizedErrorBody, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) {
    return null;
  }
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return null;
  }
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

export function extractCookieToken(cookieHeader: string | null, name = "singular_auth"): string | null {
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      const value = part.slice(idx + 1).trim();
      if (!value) return null;
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}

export async function authorizeAdminCaller(
  req: Request,
  options: ForwardOptions = {},
): Promise<Response | null> {
  const token =
    extractBearerToken(req.headers.get("authorization")) ??
    extractCookieToken(req.headers.get("cookie"));
  if (!token) {
    return jsonResponse(
      {
        code: "UNAUTHORIZED",
        message: "Token de autenticação ausente ou inválido",
        details: null,
      },
      401,
    );
  }

  const env = options.env ?? (process.env as ServerEnvLike);
  const fetchImpl = options.fetchImpl ?? fetch;
  const resolver = options.resolveCaller ?? customCallerResolver;

  const caller = resolver
    ? await resolver(token, req)
    : await defaultResolveCaller(token, req, env, fetchImpl, options.timeoutMs ?? PROXY_TIMEOUT_MS);

  if (!caller || !Array.isArray(caller.roles)) {
    return jsonResponse(
      {
        code: "UNAUTHORIZED",
        message: "Sessão inválida ou expirada",
        details: null,
      },
      401,
    );
  }

  if (!isAdmin(caller.roles)) {
    return jsonResponse(
      {
        code: "FORBIDDEN",
        message: "Acesso permitido apenas para administradores",
        details: null,
      },
      403,
    );
  }

  return null;
}

export async function forwardToNeckbook(
  req: Request,
  targetPath: string,
  options: ForwardOptions = {},
): Promise<Response> {
  const env = options.env ?? (process.env as ServerEnvLike);

  // (0) Respeitar feature flag server-side do módulo NeckBook
  if (!isNeckbookProxyEnabled(env)) {
    return jsonResponse(
      {
        code: "NECKBOOK_DISABLED",
        message: "Módulo NeckBook desabilitado",
        details: null,
      },
      404,
    );
  }

  // (1) Autorizar o chamador admin PRIMEIRO (Task 3.4)
  const authErrorResponse = await authorizeAdminCaller(req, options);
  if (authErrorResponse) {
    return authErrorResponse;
  }

  // (2) Só então checar presença de NECKBOOK_ADMIN_KEY (Task 3.3)
  const adminKey = readServerAdminKey(env);
  if (!adminKey) {
    return jsonResponse(
      {
        code: "SERVER_ADMIN_KEY_MISSING",
        message: "Servidor não configurado (Admin_Key ausente)",
        details: null,
      },
      500,
    );
  }

  // (3) Injetar Admin_Key e encaminhar com timeout de 30s
  const baseUrl = resolveBaseUrl(env).replace(/\/+$/, "");
  const incomingUrl = new URL(req.url);
  const normalizedPath = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  const targetUrl = `${baseUrl}${normalizedPath}${incomingUrl.search}`;

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? PROXY_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let bodyText: string | undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const rawBody = await req.text();
      if (rawBody.length > 0) {
        bodyText = rawBody;
      }
    }

    const upstream = await fetchImpl(targetUrl, {
      method: req.method,
      headers: {
        Authorization: `AdminKey ${adminKey}`,
        "Content-Type": "application/json",
      },
      body: bodyText,
      signal: controller.signal,
    });

    if (upstream.status === 204) {
      return new Response(null, { status: 204 });
    }

    const responseText = await upstream.text();

    return new Response(responseText, {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"));
    const status = isAbort ? 504 : 502;
    return jsonResponse(
      {
        code: "NECKBOOK_UNAVAILABLE",
        message: "Falha de comunicação com o servidor",
        details: null,
      },
      status,
    );
  } finally {
    clearTimeout(timer);
  }
}
