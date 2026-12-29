import React from "react";
import { render, screen } from "@testing-library/react";
import TeachersEvaluation from "@/app/professor-avaliacao/page";

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

const mockAuthState = {
  user: {
    id: "11111111-1111-1111-1111-111111111111",
    fullName: "Prof. Lucas Standard",
    email: "standard@singularsystem.com.br",
    roles: ["AutonomousProfessional", "Teacher"],
  },
  token: "jwt-standard-teste",
  isLoading: false,
};

const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  refresh: jest.fn(),
};

const mockSecureFetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => ({
    success: true,
    data: { total: 3, pendingFill: 2, pendingSign: 0, signed: 1 },
  }),
});

const mockEvaluationsResult = {
  evaluations: [
    {
      id: EMPTY_GUID,
      student: {
        id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        fullName: "Aluno Sem Documento Um",
        schoolName: "Escola A",
        serie: "1º Ano",
      },
      localCreatedAt: "01/01/2026",
      status: "Incompleto",
    },
    {
      id: EMPTY_GUID,
      student: {
        id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
        fullName: "Aluno Sem Documento Dois",
        schoolName: "Escola B",
        serie: "2º Ano",
      },
      localCreatedAt: "02/01/2026",
      status: "Incompleto",
    },
    {
      id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
      student: {
        id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        fullName: "Aluno Com Documento",
        schoolName: "Escola C",
        serie: "3º Ano",
      },
      localCreatedAt: "03/01/2026",
      status: "Completo",
    },
  ],
  total: 3,
  uniqueTotal: 3,
  error: null,
  loading: false,
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuthState,
}));

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({ secureFetch: mockSecureFetch }),
}));

jest.mock("@/hooks/useFetchTeacherEvaluations", () => ({
  useFetchTeacherEvaluations: () => mockEvaluationsResult,
}));

jest.mock("@/components/filtros/filters-modal", () => ({
  FiltersModal: () => null,
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
}));

describe("TeachersEvaluation - chaves únicas de linhas com Guid.Empty", () => {
  it("renderiza múltiplas avaliações com Guid.Empty sem erro de key duplicada", () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
      render(<TeachersEvaluation />);

      expect(screen.getAllByText("Aluno Sem Documento Um").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Aluno Sem Documento Dois").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Aluno Com Documento").length).toBeGreaterThanOrEqual(1);

      const sameKeyErrors = errorSpy.mock.calls.filter((args) =>
        args.some(
          (arg) => typeof arg === "string" && arg.includes("same key"),
        ),
      );
      expect(sameKeyErrors).toHaveLength(0);
    } finally {
      errorSpy.mockRestore();
    }
  });
});
