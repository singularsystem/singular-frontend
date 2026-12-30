import React from "react";
import { render, cleanup, within } from "@testing-library/react";
import * as fc from "fast-check";
import Usuarios from "@/app/usuarios/page";
import { useFetchUsers } from "@/hooks/useFetchUsers";
import type { Usuario } from "@/types/usuario";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  );
});

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: { id: "current-admin", fullName: "Admin", roles: ["Admin"], city: "Todos" },
    token: "test-token",
    isLoading: false,
  }),
}));

jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

jest.mock("@/hooks/useFetchUsers", () => ({
  useFetchUsers: jest.fn(),
}));

jest.mock("@/hooks/useFetchCitiesByUf", () => ({
  useFetchCitiesByUf: () => ({ cities: [], loading: false }),
}));

jest.mock("@/components/usuario/cadastro-modal", () => ({
  CadastroUsuarioModal: () => null,
}));
jest.mock("@/components/usuario/edicao-modal", () => ({
  EditarUsuarioModal: () => null,
}));
jest.mock("@/components/usuario/resetar-senha-modal", () => ({
  ResetarSenhaModal: () => null,
}));
jest.mock("@/components/usuario/importacao-resultado-modal", () => ({
  ImportacaoResultadoModal: () => null,
}));
jest.mock("@/components/usuario/configurar-perfil-pdf-modal", () => ({
  ConfigurarPerfilPdfModal: () => null,
}));

const mockedUseFetchUsers = useFetchUsers as jest.MockedFunction<typeof useFetchUsers>;

describe("Feature: issuer-profile-onboarding, Property 4: Botão FileText aparece exatamente para perfis não-Admin e não-Secretary", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  // Validates: Requirements 4.1
  test("Property 4: botão Configurar Perfil PDF é renderizado se e somente se o usuário não for Admin nem Secretary", () => {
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
      "SchoolAdmin",
      "MunicipalManager"
    );

    const usuariosArb = fc.array(
      fc.record({
        role: roleArb,
      }),
      { minLength: 1, maxLength: 6 }
    );

    fc.assert(
      fc.property(usuariosArb, (items) => {
        cleanup();

        const usuarios = items.map((item, idx) => ({
          id: `user-${idx}`,
          fullName: `Usuario ${idx}`,
          email: `user${idx}@example.com`,
          roles: [item.role],
          city: "Fortaleza",
          status: "Ativo",
          localLastLogin: "-",
        })) as unknown as Usuario[];

        mockedUseFetchUsers.mockReturnValue({
          usuarios,
          total: usuarios.length,
          error: null,
          loading: false,
        } as any);

        const { container } = render(<Usuarios />);

        const rows = container.querySelectorAll("tbody tr");
        expect(rows.length).toBe(usuarios.length);

        usuarios.forEach((u, idx) => {
          const row = rows[idx] as HTMLElement;
          const btn = within(row).queryByTitle("Configurar Perfil PDF");
          const lowerRole = (u.roles?.[0] ?? "").toLowerCase();
          const shouldShow = lowerRole !== "admin" && lowerRole !== "secretary";

          if (shouldShow) {
            expect(btn).not.toBeNull();
          } else {
            expect(btn).toBeNull();
          }
        });
      }),
      { numRuns: 100 }
    );
  });
});
