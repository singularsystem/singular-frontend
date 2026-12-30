import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import * as fc from "fast-check";
import { PrimeiroAcessoContent, type Step } from "@/components/primeiro-acesso/primeiro-acesso-content";
import { useAuth } from "@/contexts/auth-context";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
}));

jest.mock("@/contexts/auth-context", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

jest.mock("@/components/primeiro-acesso/issuer-profile-onboarding-step", () => ({
  IssuerProfileOnboardingStep: () => (
    <div data-testid="mock-onboarding-step">Onboarding Step</div>
  ),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("Feature: issuer-profile-onboarding, Property 9: Indicador de progresso reflete a etapa atual", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  // Validates: Requirements 6.1, 6.2, 6.3, 6.4
  test("Property 9: indicador oculto para Admin/Secretary e destaca passo ativo para demais perfis", () => {
    const stepArb = fc.constantFrom<Step>("password", "issuer-profile");
    const roleArb = fc.constantFrom(
      "Admin",
      "ADMIN",
      "admin",
      "Secretary",
      "SECRETARY",
      "secretary",
      "Psychologist",
      "Psychopedagogue",
      "Teacher",
      "SocialWorker",
      "SpeechTherapist",
      "AutonomousProfessional",
      "SchoolAdmin"
    );
    const rolesArb = fc.array(roleArb, { minLength: 1, maxLength: 3 });

    fc.assert(
      fc.property(stepArb, rolesArb, (step, roles) => {
        cleanup();

        mockedUseAuth.mockReturnValue({
          token: "test-token",
          isAuthenticated: true,
          isLoading: false,
          user: {
            id: "user-1",
            email: "user@example.com",
            fullName: "Profissional Teste",
            roles,
          } as any,
          login: jest.fn(),
          logout: jest.fn(),
          fetchUser: jest.fn().mockResolvedValue(true),
          setupAutoLogout: jest.fn(),
        });

        render(<PrimeiroAcessoContent initialStep={step} />);

        const isExcluded = roles.some(
          (r) => r.toLowerCase() === "admin" || r.toLowerCase() === "secretary"
        );

        const indicator = screen.queryByTestId("onboarding-progress-indicator");

        if (isExcluded) {
          expect(indicator).toBeNull();
        } else {
          expect(indicator).not.toBeNull();
          expect(screen.getByText("Etapa 1 de 2: Defina sua senha")).not.toBeNull();
          expect(screen.getByText("Etapa 2 de 2: Confirme seus dados")).not.toBeNull();

          const step1Badge = screen.getByTestId("step-1-badge");
          const step2Badge = screen.getByTestId("step-2-badge");

          if (step === "password") {
            expect(step1Badge.className).toContain("bg-brand-navy");
            expect(step1Badge.className).toContain("text-white");
            expect(step2Badge.className).toContain("bg-gray-200");
            expect(step2Badge.className).toContain("text-gray-500");
          } else {
            expect(step2Badge.className).toContain("bg-brand-navy");
            expect(step2Badge.className).toContain("text-white");
            expect(step1Badge.className).toContain("bg-gray-200");
            expect(step1Badge.className).toContain("text-gray-500");
          }
        }
      }),
      { numRuns: 100 }
    );
  });
});
