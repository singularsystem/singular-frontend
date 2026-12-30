export const COOKIE_SESSION_TOKEN = "__cookie_session__";

/**
 * Monta headers de autenticação sem expor JWT em localStorage.
 * Quando a sessão foi hidratada pelo cookie HttpOnly (`COOKIE_SESSION_TOKEN`),
 * o navegador envia o cookie automaticamente via `credentials: "include"`.
 */
export function buildAuthHeaders(
  token: string | null | undefined,
  extra: Record<string, string> = {},
): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (token && token !== COOKIE_SESSION_TOKEN) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}
