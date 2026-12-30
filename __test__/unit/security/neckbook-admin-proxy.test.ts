/** @jest-environment node */
import { ADMIN_ROLE } from "@/source/infrastructure/common/config/roles";
import {
  forwardToNeckbook,
  setCallerResolverForTests,
} from "@/app/api/neckbook/admin/_lib/forward";
import { PATCH as updateMunicipalityRoute } from "@/app/api/neckbook/admin/municipalities/[id]/route";
import {
  GET as listApiKeysRoute,
  POST as generateApiKeyRoute,
} from "@/app/api/neckbook/admin/municipalities/[id]/api-keys/route";
import {
  PATCH as toggleApiKeyRoute,
  DELETE as revokeApiKeyRoute,
} from "@/app/api/neckbook/admin/municipalities/[id]/api-keys/[keyId]/route";

function buildUnsignedJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.forged-signature`;
}

describe("Etapa 0 — Segurança do proxy NeckBook Admin (VULN-01 / VULN-32)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_ENABLE_NECKBOOK: "true",
      NEXT_PUBLIC_API_URL: "https://api.singular.test",
      NECKBOOK_API_URL: "https://neckbook.test",
      NECKBOOK_ADMIN_KEY: "server-key-for-test",
    };
    setCallerResolverForTests(null);
    jest.restoreAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
    setCallerResolverForTests(null);
  });

  it("rejeita JWT forjado sem assinatura (mesmo sem exp) quando /api/v1/users/me retorna 401 e nunca chama NeckBook", async () => {
    const forgedJwt = buildUnsignedJwt({ sub: "attacker", roles: [ADMIN_ROLE] });
    const fetchMock = jest.fn().mockImplementation(async (url: string) => {
      if (url === "https://api.singular.test/api/v1/users/me") {
        return new Response(JSON.stringify({ success: false }), { status: 401 });
      }
      throw new Error(`Chamada inesperada ao upstream: ${url}`);
    });

    const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
      method: "GET",
      headers: { Authorization: `Bearer ${forgedJwt}` },
    });

    const res = await forwardToNeckbook(req, "/v1/admin/municipalities", {
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.code).toBe("UNAUTHORIZED");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.singular.test/api/v1/users/me",
      expect.objectContaining({
        method: "GET",
        headers: {
          Authorization: `Bearer ${forgedJwt}`,
          "Content-Type": "application/json",
        },
      }),
    );
  });

  it("falha fechado (401) quando NEXT_PUBLIC_API_URL está ausente mesmo com JWT contendo role admin", async () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    const forgedJwt = buildUnsignedJwt({ sub: "attacker", roles: [ADMIN_ROLE] });
    const fetchMock = jest.fn();

    const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
      method: "GET",
      headers: { Authorization: `Bearer ${forgedJwt}` },
    });

    const res = await forwardToNeckbook(req, "/v1/admin/municipalities", {
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("retorna 403 quando /api/v1/users/me valida sessão mas usuário não é admin", async () => {
    const token = "valid-session-token";
    const fetchMock = jest.fn().mockImplementation(async (url: string) => {
      if (url === "https://api.singular.test/api/v1/users/me") {
        return new Response(
          JSON.stringify({ data: { id: "u1", roles: ["Teacher"] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      throw new Error(`Chamada inesperada ao upstream: ${url}`);
    });

    const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const res = await forwardToNeckbook(req, "/v1/admin/municipalities", {
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.code).toBe("FORBIDDEN");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("encaminha com AdminKey somente após /api/v1/users/me confirmar role admin", async () => {
    const token = "valid-admin-token";
    const fetchMock = jest.fn().mockImplementation(async (url: string) => {
      if (url === "https://api.singular.test/api/v1/users/me") {
        return new Response(
          JSON.stringify({ data: { id: "a1", roles: [ADMIN_ROLE] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url === "https://neckbook.test/v1/admin/municipalities") {
        return new Response("<html>not json</html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        });
      }
      throw new Error(`URL inesperada: ${url}`);
    });

    const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const res = await forwardToNeckbook(req, "/v1/admin/municipalities", {
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.status).toBe(200);
    // Garante que Content-Type upstream text/html nunca é refletido
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(
      "https://neckbook.test/v1/admin/municipalities",
      expect.objectContaining({
        headers: {
          Authorization: "AdminKey server-key-for-test",
          "Content-Type": "application/json",
        },
      }),
    );
  });

  it.each([undefined, "", "false"])(
    "retorna 404 NECKBOOK_DISABLED quando NEXT_PUBLIC_ENABLE_NECKBOOK=%p sem chamar /users/me nem NeckBook",
    async (flagValue) => {
      if (flagValue === undefined) {
        delete process.env.NEXT_PUBLIC_ENABLE_NECKBOOK;
      } else {
        process.env.NEXT_PUBLIC_ENABLE_NECKBOOK = flagValue;
      }

      const fetchMock = jest.fn();
      const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
        method: "GET",
        headers: { Authorization: "Bearer anything" },
      });

      const res = await forwardToNeckbook(req, "/v1/admin/municipalities", {
        fetchImpl: fetchMock as unknown as typeof fetch,
      });

      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.code).toBe("NECKBOOK_DISABLED");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each(["..", ".", "../secret", "a/b", "id%2f1", ""])(
    "bloqueia path traversal com 400 INVALID_PATH_PARAMETER para segmento %p",
    async (badSegment) => {
      const fetchMock = jest.fn();
      global.fetch = fetchMock as unknown as typeof fetch;
      const req = new Request("http://localhost:3000/api/neckbook/admin/municipalities/x", {
        method: "PATCH",
        headers: { Authorization: "Bearer token" },
      });

      const r1 = await updateMunicipalityRoute(req, {
        params: Promise.resolve({ id: badSegment }),
      });
      expect(r1.status).toBe(400);
      expect((await r1.json()).code).toBe("INVALID_PATH_PARAMETER");

      const r2 = await listApiKeysRoute(
        new Request("http://localhost:3000/api/neckbook/admin/municipalities/x/api-keys"),
        { params: Promise.resolve({ id: badSegment }) },
      );
      expect(r2.status).toBe(400);

      const r3 = await generateApiKeyRoute(
        new Request("http://localhost:3000/api/neckbook/admin/municipalities/x/api-keys", {
          method: "POST",
        }),
        { params: Promise.resolve({ id: badSegment }) },
      );
      expect(r3.status).toBe(400);

      const r4 = await toggleApiKeyRoute(
        new Request("http://localhost:3000/api/neckbook/admin/municipalities/m1/api-keys/x", {
          method: "PATCH",
        }),
        { params: Promise.resolve({ id: "mun-1", keyId: badSegment }) },
      );
      expect(r4.status).toBe(400);

      const r5 = await revokeApiKeyRoute(
        new Request("http://localhost:3000/api/neckbook/admin/municipalities/m1/api-keys/x", {
          method: "DELETE",
        }),
        { params: Promise.resolve({ id: badSegment, keyId: "key-1" }) },
      );
      expect(r5.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("não vaza err.message em falha de comunicação (502) nem em timeout (504)", async () => {
    setCallerResolverForTests(() => ({ id: "a1", roles: [ADMIN_ROLE] }));

    const networkFailFetch = jest.fn().mockRejectedValue(
      new Error("connect ECONNREFUSED 10.0.0.5:8080 internal-secret-host"),
    );
    const req1 = new Request("http://localhost:3000/api/neckbook/admin/municipalities", {
      method: "GET",
      headers: { Authorization: "Bearer valid" },
    });
    const res502 = await forwardToNeckbook(req1, "/v1/admin/municipalities", {
      fetchImpl: networkFailFetch as unknown as typeof fetch,
    });
    expect(res502.status).toBe(502);
    const body502 = await res502.json();
    expect(body502.code).toBe("NECKBOOK_UNAVAILABLE");
    expect(body502.details).toBeNull();
    expect(JSON.stringify(body502)).not.toContain("10.0.0.5");

    const abortErr = new Error("The operation was aborted");
    abortErr.name = "AbortError";
    const timeoutFetch = jest.fn().mockRejectedValue(abortErr);
    const res504 = await forwardToNeckbook(req1, "/v1/admin/municipalities", {
      fetchImpl: timeoutFetch as unknown as typeof fetch,
    });
    expect(res504.status).toBe(504);
    const body504 = await res504.json();
    expect(body504.details).toBeNull();
  });
});
