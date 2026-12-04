import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import * as fc from "fast-check";
import { ConfigurarPerfilPdfModal } from "@/components/usuario/configurar-perfil-pdf-modal";
import { useAdminIssuerProfileViewModel } from "@/source/view-model/perfil/useAdminIssuerProfileViewModel";

jest.mock("@/source/view-model/perfil/useAdminIssuerProfileViewModel", () => ({
  useAdminIssuerProfileViewModel: jest.fn(),
  validateLogoFile: jest.fn(() => null),
}));

jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

const mockedUseAdminVM = useAdminIssuerProfileViewModel as jest.MockedFunction<
  typeof useAdminIssuerProfileViewModel
>;

describe("Feature: issuer-profile-onboarding, Property 6: DisplayName vazio bloqueia submissão sem chamar a API", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
    global.fetch = originalFetch;
  });

  // Validates: Requirements 4.6, 5.9
  test("Property 6: submeter modal Admin com displayName vazio ou só espaços exibe erro e não chama API", () => {
    const whitespaceArb = fc
      .array(fc.constantFrom(" ", "\t"), { minLength: 0, maxLength: 12 })
      .map((chars) => chars.join(""));

    fc.assert(
      fc.property(whitespaceArb, (blankDisplayName) => {
        cleanup();
        (global.fetch as jest.Mock).mockClear();
        const saveProfileMock = jest.fn().mockResolvedValue(true);

        mockedUseAdminVM.mockReturnValue({
          displayName: blankDisplayName,
          setDisplayName: jest.fn(),
          professionalRegistration: "CRP 06/12345",
          setProfessionalRegistration: jest.fn(),
          phone: "",
          setPhone: jest.fn(),
          email: "",
          setEmail: jest.fn(),
          logoPreviewUrl: null,
          selectedFile: null,
          handleFileChange: jest.fn(),
          saveProfile: saveProfileMock,
          isLoading: false,
          isSaving: false,
          errorMessage: null,
        });

        render(
          <ConfigurarPerfilPdfModal
            userId="user-123"
            userName="Dra. Maria"
            open={true}
            onClose={jest.fn()}
            token="test-token"
          />
        );

        const submitButton = screen.getByRole("button", { name: /Salvar/i });
        fireEvent.click(submitButton);

        expect(saveProfileMock).not.toHaveBeenCalled();
        expect(global.fetch).not.toHaveBeenCalled();
        expect(screen.getByText("O nome profissional é obrigatório.")).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });
});
