import fc from "fast-check";
import { renderHook } from "@testing-library/react";
import { useBack } from "@/hooks/use-back";

const mockPush = jest.fn();
let mockLastRoute: string | null = null;

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@/contexts/navigation-context", () => ({
  useLastRoute: () => mockLastRoute,
}));

describe("Etapa 4 — useBack proteção contra Open Redirect (VULN-24)", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockLastRoute = null;
    window.history.replaceState({}, "", "/detalhes");
  });

  it.each([
    "https://evil.com",
    "http://evil.com/phish",
    "//evil.com",
    "///evil.com",
    "/\\evil.com",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
  ])("rejeita returnTo malicioso: %s", (malicious) => {
    window.history.replaceState(
      {},
      "",
      `/detalhes?returnTo=${encodeURIComponent(malicious)}`
    );
    const { result } = renderHook(() => useBack("/dashboard"));
    result.current();

    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  it("permite returnTo relativo seguro com query string", () => {
    window.history.replaceState(
      {},
      "",
      `/detalhes?returnTo=${encodeURIComponent("/alunos/123?tab=pei")}`
    );
    const { result } = renderHook(() => useBack("/dashboard"));
    result.current();

    expect(mockPush).toHaveBeenCalledWith("/alunos/123?tab=pei");
  });

  it("nunca redireciona para URLs absolutas ou protocol-relative (fast-check)", () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.webUrl(),
          fc.string().map((s) => `//${s}`),
          fc.string().map((s) => `javascript:${s}`)
        ),
        (candidate) => {
          mockPush.mockClear();
          window.history.replaceState(
            {},
            "",
            `/detalhes?returnTo=${encodeURIComponent(candidate)}`
          );
          const { result } = renderHook(() => useBack("/dashboard"));
          result.current();
          const target = mockPush.mock.calls[0]?.[0];
          expect(typeof target).toBe("string");
          expect(target.startsWith("/")).toBe(true);
          expect(target.startsWith("//")).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });
});
