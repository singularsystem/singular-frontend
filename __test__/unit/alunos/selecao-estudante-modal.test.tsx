import React from "react";
import { render, screen } from "@testing-library/react";
import { SelecaoEstudanteModal } from "@/components/estudante/selecao-estudante-modal";
import type { Student } from "@/types/aluno";

const mockUseFetchStudents = jest.fn();
const mockUseFetchSchools = jest.fn();

jest.mock("@/hooks/useFetchStudents", () => ({
  useFetchStudents: (...args: unknown[]) => mockUseFetchStudents(...args),
}));

jest.mock("@/hooks/useFetchSchools", () => ({
  useFetchSchools: (...args: unknown[]) => mockUseFetchSchools(...args),
}));

jest.mock("@/components/ui/use-toast", () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

const sampleStudent: Student = {
  id: "student-1",
  fullName: "Maria Oliveira",
  schoolName: "Escola Teste",
  schoolID: "school-1",
  dateOfBirth: "2015-03-10",
  formattedDateOfBirth: "10/03/2015",
} as unknown as Student;

describe("SelecaoEstudanteModal estados mutuamente exclusivos", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseFetchSchools.mockReturnValue({
      escolas: [],
      loading: false,
      error: null,
    });
  });

  test("exibe apenas estado de carregamento enquanto busca alunos", () => {
    mockUseFetchStudents.mockReturnValue({
      alunos: [],
      total: 0,
      loading: true,
      error: null,
    });

    render(
      <SelecaoEstudanteModal
        open={true}
        onOpenChange={jest.fn()}
        handleStart={jest.fn()}
        documentName="PEI"
      />,
    );

    expect(screen.getByText("Carregando alunos...")).toBeTruthy();
    expect(screen.queryByText("Nenhum aluno encontrado.")).toBeNull();
    expect(screen.queryByText("Maria Oliveira")).toBeNull();
  });

  test("exibe o aluno sem exibir 'Nenhum aluno encontrado.' ao mesmo tempo", () => {
    mockUseFetchStudents.mockReturnValue({
      alunos: [sampleStudent],
      total: 1,
      loading: false,
      error: null,
    });

    render(
      <SelecaoEstudanteModal
        open={true}
        onOpenChange={jest.fn()}
        handleStart={jest.fn()}
        documentName="PEI"
      />,
    );

    expect(screen.getAllByText("Maria Oliveira").length).toBeGreaterThan(0);
    expect(screen.queryByText("Nenhum aluno encontrado.")).toBeNull();
  });

  test("exibe exatamente um aviso de vazio quando não há alunos", () => {
    mockUseFetchStudents.mockReturnValue({
      alunos: [],
      total: 0,
      loading: false,
      error: null,
    });

    render(
      <SelecaoEstudanteModal
        open={true}
        onOpenChange={jest.fn()}
        handleStart={jest.fn()}
        documentName="PEI"
      />,
    );

    expect(screen.getAllByText("Nenhum aluno encontrado.")).toHaveLength(1);
    expect(screen.queryByText("Carregando alunos...")).toBeNull();
  });
});
