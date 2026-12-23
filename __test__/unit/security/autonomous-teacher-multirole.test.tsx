import React from "react";
import { render, screen } from "@testing-library/react";
import {
  isAutonomousProfessional,
  isTeacher,
} from "@/source/infrastructure/common/config/roles";
import TeachersScreenings from "@/app/professor-triagem/page";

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

const mockSecureFetch = jest.fn();

const mockScreeningsResult = {
  screenings: [],
  total: 0,
  uniqueTotal: 0,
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

jest.mock("@/hooks/useFetchTeacherScreenings", () => ({
  useFetchTeacherScreenings: () => mockScreeningsResult,
}));

jest.mock("@/components/estudante/selecao-estudante-modal", () => ({
  SelecaoEstudanteModal: () => null,
}));

jest.mock("@/components/filtros/filters-modal", () => ({
  FiltersModal: () => null,
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
}));

describe("Multi-role AutonomousProfessional + Teacher", () => {
  it("reconhece Teacher e AutonomousProfessional independente da ordem em user.roles", () => {
    expect(isTeacher(["AutonomousProfessional", "Teacher"])).toBe(true);
    expect(isAutonomousProfessional(["AutonomousProfessional", "Teacher"])).toBe(true);
    expect(isTeacher(["Teacher", "AutonomousProfessional"])).toBe(true);
    expect(isTeacher(["AutonomousProfessional"])).toBe(false);
  });

  it("exibe o botão 'Nova Triagem' para usuário Standard/Golden com roles ['AutonomousProfessional', 'Teacher']", () => {
    render(<TeachersScreenings />);
    expect(screen.getByRole("button", { name: /Nova Triagem/i })).not.toBeNull();
  });
});
