import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import * as fc from "fast-check";
import {
  IssuerProfileOnboardingStep,
  isIssuerProfilePreConfigured,
} from "@/components/primeiro-acesso/issuer-profile-onboarding-step";
import { useIssuerProfileViewModel } from "@/source/view-model/perfil/useIssuerProfileViewModel";

jest.mock("@/source/view-model/perfil/useIssuerProfileViewModel", () => ({
  useIssuerProfileViewModel: jest.fn(),
}));

const mockedUseIssuerVM = useIssuerProfileViewModel as jest.MockedFunction<
  typeof useIssuerProfileViewModel
>;

describe("Feature: issuer-profile-onboarding, Property 8: Modo inicial da etapa 2 determinado pelo estado do IssuerProfile", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  // Validates: Requirements 5.3, 5.4
  test("Property 8: modo inicial é visualização sse displayName não vazio e diferente de userFullName (case-insensitive)", () => {
    const nameArb = fc
      .string({ minLength: 2, maxLength: 40 })
      .filter((s) => s.trim().length >= 2 && !s.includes("\r") && !s.includes("\n"));

    const scenarioArb = nameArb.chain((fullName) =>
      fc.oneof(
        // Empty or whitespace
        fc.constant({ fullName, displayName: "" }),
        fc.constant({ fullName, displayName: "   " }),
        // Same as fullName (exact case)
        fc.constant({ fullName, displayName: fullName }),
        // Same as fullName (different case)
        fc.constant({ fullName, displayName: fullName.toUpperCase() }),
        fc.constant({ fullName, displayName: fullName.toLowerCase() }),
        // Distinct non-empty displayName
        nameArb
          .filter((d) => d.trim().toLowerCase() !== fullName.trim().toLowerCase())
          .map((displayName) => ({ fullName, displayName }))
      )
    );

    fc.assert(
      fc.property(scenarioArb, ({ fullName, displayName }) => {
        cleanup();

        mockedUseIssuerVM.mockReturnValue({
          displayName,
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
          saveProfile: jest.fn().mockResolvedValue(true),
          isLoading: false,
          isSaving: false,
          errorMessage: null,
          successMessage: null,
          reload: jest.fn(),
        });

        render(
          <IssuerProfileOnboardingStep
            token="test-token"
            userFullName={fullName}
            onComplete={jest.fn()}
          />
        );

        const expectedViewMode = isIssuerProfilePreConfigured(displayName, fullName);

        if (expectedViewMode) {
          expect(screen.queryByTestId("onboarding-view-mode")).not.toBeNull();
          expect(screen.queryByTestId("onboarding-edit-mode")).toBeNull();
          expect(
            screen.getByText(
              "Confira seus dados profissionais que aparecerão nos documentos PDF."
            )
          ).not.toBeNull();
          expect(screen.getByRole("button", { name: /Confirmar e entrar/i })).not.toBeNull();
          expect(screen.getByRole("button", { name: /Editar/i })).not.toBeNull();
        } else {
          expect(screen.queryByTestId("onboarding-edit-mode")).not.toBeNull();
          expect(screen.queryByTestId("onboarding-view-mode")).toBeNull();
          expect(
            screen.getByText(
              "Preencha seus dados profissionais antes de continuar. Eles aparecerão no cabeçalho de todos os documentos PDF gerados."
            )
          ).not.toBeNull();
          expect(screen.getByRole("button", { name: /Salvar e entrar/i })).not.toBeNull();
        }

        // "Pular por agora" always visible
        expect(screen.getByRole("button", { name: /Pular por agora/i })).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });
});
