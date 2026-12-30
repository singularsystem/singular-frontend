import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { formatOptionalText } from '@/source/view-model/plan';
import { AlunoFormScreen } from '@/source/view/screens/alunos/AlunoFormScreen';
import { AlunoRepositoryImpl } from '@/source/infrastructure/alunos/AlunoRepositoryImpl';
import type { AuthUser } from '@/types/usuario';

const mockPush = jest.fn();
const mockBack = jest.fn();

if (typeof global.ResizeObserver === 'undefined') {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof global.ResizeObserver;
}
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: jest.fn(),
  }),
}));

jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

jest.mock('@/hooks/useFetchCitiesByUf', () => ({
  useFetchCitiesByUf: () => ({ cities: [], loading: false }),
}));

jest.mock('@/hooks/useFetchSchools', () => ({
  useFetchSchoolsByCity: () => ({ schools: [], loading: false }),
}));

jest.mock('@/source/view/hooks/alunos/useAlunoForm', () => ({
  useAlunoForm: () => ({
    state: {
      formData: {
        name: 'Aluno Teste',
        birthDate: '2010-01-01',
        schoolCity: '',
        schoolState: '',
      },
      errors: {},
      isSubmitting: false,
    },
    updateField: jest.fn(),
    submit: jest.fn(),
  }),
}));

let mockUser: AuthUser | null = null;
jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: mockUser,
    isLoading: false,
    token: 'fake-token',
    logout: jest.fn(),
  }),
}));

describe('Feature: modulo-3-3-frontend-gating, Tarefa 9.3: Aluno sem escola', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  describe('formatOptionalText (Requirements: 11.4, 11.5)', () => {
    it('deve retornar "—" para valores nulos, indefinidos ou em branco', () => {
      expect(formatOptionalText(undefined)).toBe('—');
      expect(formatOptionalText(null)).toBe('—');
      expect(formatOptionalText('')).toBe('—');
      expect(formatOptionalText('   ')).toBe('—');
      expect(formatOptionalText('\t\n ')).toBe('—');
    });

    it('deve retornar o texto aparado quando o valor for fornecido', () => {
      expect(formatOptionalText('Escola Municipal São Paulo')).toBe('Escola Municipal São Paulo');
      expect(formatOptionalText('  Curitiba  ')).toBe('Curitiba');
      expect(formatOptionalText('PR')).toBe('PR');
    });
  });

  describe('AlunoFormScreen: Rótulo "(opcional)" em planos privados (Requirements: 11.1, 11.2)', () => {
    it('deve exibir "(opcional)" para usuário com plano Standard', () => {
      mockUser = {
        id: 'user-std',
        fullName: 'Prof Autonomo',
        email: 'autonomo@test.com',
        roles: ['Teacher', 'AutonomousProfessional'],
        planType: 'Standard',
        planStatus: 'Active',
      } as any;

      render(<AlunoFormScreen />);
      const heading = screen.getByText(/Dados Escolares/i);
      expect(heading).not.toBeNull();
      expect(screen.getByText('(opcional)')).not.toBeNull();
    });

    it('deve exibir "(opcional)" para usuário com plano Empresa', () => {
      mockUser = {
        id: 'user-emp',
        fullName: 'Admin Escola',
        email: 'escola@test.com',
        roles: ['SchoolAdmin'],
        planType: 'Empresa',
        planStatus: 'Active',
      } as any;

      render(<AlunoFormScreen />);
      expect(screen.getByText('(opcional)')).not.toBeNull();
    });

    it('NÃO deve exibir "(opcional)" para plano Público', () => {
      mockUser = {
        id: 'user-pub',
        fullName: 'Prof Público',
        email: 'publico@test.com',
        roles: ['Teacher'],
        planType: 'Publico',
        planStatus: 'Active',
      } as any;

      render(<AlunoFormScreen />);
      expect(screen.queryByText('(opcional)')).toBeNull();
    });

    it('NÃO deve exibir "(opcional)" para usuário Admin da plataforma', () => {
      mockUser = {
        id: 'user-adm',
        fullName: 'Admin Master',
        email: 'admin@test.com',
        roles: ['Admin'],
        planType: undefined,
        planStatus: undefined,
      } as any;

      render(<AlunoFormScreen />);
      expect(screen.queryByText('(opcional)')).toBeNull();
    });
  });

  describe('AlunoRepositoryImpl: Omissão de campos escolares vazios (Requirement: 11.3)', () => {
    it('deve omitir schoolName, schoolCity, schoolState e schoolID vazios em createAluno', async () => {
      let capturedPayload: any = null;
      const fakeSecureFetch = jest.fn().mockImplementation(async (_url: string, init?: any) => {
        capturedPayload = JSON.parse(init.body);
        return {
          ok: true,
          json: async () => ({ data: { id: 'new-id', ...capturedPayload } }),
        };
      });

      const repo = new AlunoRepositoryImpl(fakeSecureFetch as any);
      await repo.createAluno({
        name: 'Aluno Teste',
        birthDate: '2015-05-05',
        schoolName: '   ',
        schoolCity: '',
        schoolState: '',
        schoolID: undefined,
      } as any);

      expect(capturedPayload).not.toBeNull();
      expect(capturedPayload.name).toBe('Aluno Teste');
      expect(capturedPayload.schoolName).toBeUndefined();
      expect(capturedPayload.schoolCity).toBeUndefined();
      expect(capturedPayload.schoolState).toBeUndefined();
      expect(capturedPayload.schoolID).toBeUndefined();
    });

    it('deve preservar campos escolares quando preenchidos em createAluno', async () => {
      let capturedPayload: any = null;
      const fakeSecureFetch = jest.fn().mockImplementation(async (_url: string, init?: any) => {
        capturedPayload = JSON.parse(init.body);
        return {
          ok: true,
          json: async () => ({ data: { id: 'new-id', ...capturedPayload } }),
        };
      });

      const repo = new AlunoRepositoryImpl(fakeSecureFetch as any);
      await repo.createAluno({
        name: 'Aluno Teste',
        birthDate: '2015-05-05',
        schoolName: 'Escola Primavera',
        schoolCity: 'Curitiba',
        schoolState: 'PR',
        schoolID: 'school-123',
      } as any);

      expect(capturedPayload).not.toBeNull();
      expect(capturedPayload.schoolName).toBe('Escola Primavera');
      expect(capturedPayload.schoolCity).toBe('Curitiba');
      expect(capturedPayload.schoolState).toBe('PR');
      expect(capturedPayload.schoolID).toBe('school-123');
    });
  });
});
