import { renderHook, act } from "@testing-library/react";
import * as fc from "fast-check";
import { useAdminIssuerProfileViewModel } from "@/source/view-model/perfil/useAdminIssuerProfileViewModel";

const mockSecureFetch = jest.fn();

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({ secureFetch: mockSecureFetch }),
}));

describe("Feature: issuer-profile-onboarding, Property 7: Arquivo fora dos critérios bloqueado no frontend sem chamar a API", () => {
  const MAX_BYTES = 2 * 1024 * 1024;
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
    mockSecureFetch.mockReset();
  });

  afterEach(() => {
    jest.clearAllMocks();
    global.fetch = originalFetch;
  });

  // Validates: Requirements 4.8
  test("Property 7: handleFileChange rejeita arquivos > 2MB ou tipo != PNG/JPEG sem chamar API e seta errorMessage", () => {
    const invalidTypeArb = fc.constantFrom(
      "application/pdf",
      "image/gif",
      "image/svg+xml",
      "image/webp",
      "text/plain",
      "application/octet-stream",
      ""
    );

    const invalidFileArb = fc.oneof(
      // Invalid MIME type with valid size
      fc.record({
        type: invalidTypeArb,
        size: fc.integer({ min: 1, max: MAX_BYTES }),
        name: fc.constant("arquivo.pdf"),
      }),
      // Valid MIME type with size > 2MB
      fc.record({
        type: fc.constantFrom("image/png", "image/jpeg"),
        size: fc.integer({ min: MAX_BYTES + 1, max: MAX_BYTES + 10_000_000 }),
        name: fc.constant("logo-grande.png"),
      })
    );

    fc.assert(
      fc.property(invalidFileArb, ({ type, size, name }) => {
        mockSecureFetch.mockClear();
        (global.fetch as jest.Mock).mockClear();

        const { result, unmount } = renderHook(() =>
          useAdminIssuerProfileViewModel(null, "test-token")
        );

        const fakeFile = new File(["x"], name, { type });
        Object.defineProperty(fakeFile, "size", { value: size });

        act(() => {
          result.current.handleFileChange(fakeFile);
        });

        expect(result.current.selectedFile).toBeNull();
        expect(result.current.errorMessage).not.toBeNull();
        expect(mockSecureFetch).not.toHaveBeenCalled();
        expect(global.fetch).not.toHaveBeenCalled();

        unmount();
      }),
      { numRuns: 100 }
    );
  });
});
