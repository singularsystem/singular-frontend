import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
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

describe("Feature: issuer-profile-onboarding, Property 5: Formulário Admin populado com dados do perfil carregado", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  // Validates: Requirements 4.4
  test("Property 5: cada campo do formulário no modal exibe o valor retornado pelo perfil carregado", () => {
    const safeText = (minLength: number, maxLength: number) =>
      fc
        .string({ minLength, maxLength })
        .filter((s) => !s.includes("\r") && !s.includes("\n"));

    fc.assert(
      fc.property(
        fc.record({
          displayName: safeText(1, 80).filter((s) => s.trim().length > 0),
          professionalRegistration: fc.option(safeText(0, 40), { nil: "" }),
          phone: fc.option(safeText(0, 20), { nil: "" }),
          email: fc.option(fc.emailAddress(), { nil: "" }),
          logoUrl: fc.option(fc.webUrl({ validSchemes: ["https"] }), { nil: null }),
        }),
        (profile) => {
          cleanup();

          mockedUseAdminVM.mockReturnValue({
            displayName: profile.displayName,
            setDisplayName: jest.fn(),
            professionalRegistration: profile.professionalRegistration,
            setProfessionalRegistration: jest.fn(),
            phone: profile.phone,
            setPhone: jest.fn(),
            email: profile.email,
            setEmail: jest.fn(),
            logoPreviewUrl: profile.logoUrl,
            selectedFile: null,
            handleFileChange: jest.fn(),
            saveProfile: jest.fn().mockResolvedValue(true),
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

          const displayNameInput = screen.getByLabelText(
            /Nome Profissional ou da Instituição/i
          ) as HTMLInputElement;
          const regInput = screen.getByLabelText(
            /Registro Profissional/i
          ) as HTMLInputElement;
          const phoneInput = screen.getByLabelText(/Telefone/i) as HTMLInputElement;
          const emailInput = screen.getByLabelText(/E-mail/i) as HTMLInputElement;

          expect(displayNameInput.value).toBe(profile.displayName);
          expect(regInput.value).toBe(profile.professionalRegistration);
          expect(phoneInput.value).toBe(profile.phone);
          expect(emailInput.value).toBe(profile.email);

          const previewImg = screen.queryByAltText("Pré-visualização do logotipo") as HTMLImageElement | null;
          if (profile.logoUrl) {
            expect(previewImg).not.toBeNull();
            expect(previewImg?.getAttribute("src")).toBe(profile.logoUrl);
          } else {
            expect(previewImg).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
