import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useUsuariosEscolaViewModel } from '@/source/view-model/gestao-escola/useUsuariosEscolaViewModel';
import { useConfiguracoesEscolaViewModel } from '@/source/view-model/gestao-escola/useConfiguracoesEscolaViewModel';
import { ApiError } from '@/source/model/entities/gestao-escola';
import type { GestaoEscolaRepository } from '@/source/model/repositories/gestao-escola/GestaoEscolaRepository';
import { scan } from '@/lib/brand/legacy-scanner';
import fs from 'fs';
import path from 'path';

const mockToast = jest.fn();
jest.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: {
      id: 'u-school-admin',
      roles: ['SchoolAdmin'],
      planType: 'Empresa',
      planStatus: 'Active',
    },
    isLoading: false,
  }),
}));

describe('Feature: modulo-3-3-frontend-gating, Tarefa 10.6: Testes das telas da escola', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('useUsuariosEscolaViewModel (Requirements: 12.6, 12.7, 12.10, 12.11)', () => {
    it('deve carregar usuários, exibir contador e atualizar após cadastro e desativação', async () => {
      let currentUsers = [
        {
          id: 'u1',
          fullName: 'Prof Ana',
          email: 'ana@escola.com',
          role: 'Teacher',
          isActive: true,
          createdAt: '2026-01-01',
          lastLogin: null,
        },
      ];
      let usedCount = 1;

      const mockRepo: GestaoEscolaRepository = {
        listUsers: jest.fn().mockImplementation(async () => ({
          items: currentUsers,
          total: currentUsers.length,
          summary: { used: usedCount, max: 5 },
        })),
        registerUser: jest.fn().mockImplementation(async (input) => {
          currentUsers = [
            ...currentUsers,
            {
              id: 'u2',
              fullName: input.fullName,
              email: input.email,
              role: input.type,
              isActive: true,
              createdAt: '2026-01-02',
              lastLogin: null,
            },
          ];
          usedCount = 2;
        }),
        deactivateUser: jest.fn().mockImplementation(async (id) => {
          currentUsers = currentUsers.filter((u) => u.id !== id);
          usedCount = 1;
        }),
        getProfessionalConfig: jest.fn().mockResolvedValue({
          psychologistEnabled: true,
          psychopedagogueEnabled: false,
          socialWorkEnabled: false,
        }),
        updateProfessionalConfig: jest.fn().mockResolvedValue(undefined),
      };

      const { result } = renderHook(() =>
        useUsuariosEscolaViewModel({ repository: mockRepo })
      );

      // Esperar carregar
      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      expect(result.current.usersCounterText).toBe('1 de 5 usuários');
      expect(result.current.availableTypes).toEqual(['Teacher', 'Psychologist']);

      // Cadastrar usuário
      await act(async () => {
        const ok = await result.current.registerUser({
          fullName: 'Dr Carlos',
          email: 'carlos@escola.com',
          type: 'Psychologist',
        });
        expect(ok).toBe(true);
      });

      expect(mockRepo.registerUser).toHaveBeenCalledWith({
        fullName: 'Dr Carlos',
        email: 'carlos@escola.com',
        type: 'Psychologist',
      });
      expect(result.current.usersCounterText).toBe('2 de 5 usuários');

      // Desativar usuário
      act(() => {
        result.current.setUserToDeactivate(result.current.users[1]);
      });

      await act(async () => {
        await result.current.confirmDeactivate();
      });

      expect(mockRepo.deactivateUser).toHaveBeenCalledWith('u2');
      expect(result.current.usersCounterText).toBe('1 de 5 usuários');
    });

    it('em resposta 402 USER_LIMIT_EXCEEDED, deve fechar modal sem emitir toast de erro duplicado', async () => {
      const mockRepo: GestaoEscolaRepository = {
        listUsers: jest.fn().mockResolvedValue({
          items: [],
          total: 0,
          summary: { used: 5, max: 5 },
        }),
        registerUser: jest.fn().mockRejectedValue(
          new ApiError(402, 'USER_LIMIT_EXCEEDED', 'Limite de usuários atingido')
        ),
        deactivateUser: jest.fn().mockResolvedValue(undefined),
        getProfessionalConfig: jest.fn().mockResolvedValue({
          psychologistEnabled: false,
          psychopedagogueEnabled: false,
          socialWorkEnabled: false,
        }),
        updateProfessionalConfig: jest.fn().mockResolvedValue(undefined),
      };

      const { result } = renderHook(() =>
        useUsuariosEscolaViewModel({ repository: mockRepo })
      );

      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      act(() => {
        result.current.setIsModalOpen(true);
      });

      await act(async () => {
        const ok = await result.current.registerUser({
          fullName: 'Prof Extra',
          email: 'extra@escola.com',
          type: 'Teacher',
        });
        expect(ok).toBe(false);
      });

      // Modal fechado para dar lugar ao UpgradeModal emitido pelo provider
      expect(result.current.isModalOpen).toBe(false);
      // Nenhum toast destrutivo emitido
      expect(mockToast).not.toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'destructive' })
      );
    });
  });

  describe('useConfiguracoesEscolaViewModel (Requirements: 13.2, 13.3, 13.6)', () => {
    it('deve exibir aviso ao desligar switch, e o PUT não deve enviar socialWorkEnabled', async () => {
      let putPayload: any = null;
      const mockRepo: GestaoEscolaRepository = {
        listUsers: jest.fn(),
        registerUser: jest.fn(),
        deactivateUser: jest.fn(),
        getProfessionalConfig: jest.fn().mockResolvedValue({
          psychologistEnabled: true,
          psychopedagogueEnabled: true,
          socialWorkEnabled: false,
        }),
        updateProfessionalConfig: jest.fn().mockImplementation(async (payload) => {
          putPayload = payload;
        }),
      };

      const { result } = renderHook(() =>
        useConfiguracoesEscolaViewModel({ repository: mockRepo })
      );

      await act(async () => {
        await new Promise((r) => setTimeout(r, 10));
      });

      expect(result.current.psychologistEnabled).toBe(true);
      expect(result.current.psychopedagogueEnabled).toBe(true);
      expect(result.current.socialWorkEnabled).toBe(false);
      expect(result.current.showDeactivationWarning).toBe(false);

      // Desligar psicólogo
      act(() => {
        result.current.setPsychologistEnabled(false);
      });

      // Aviso inline ativado
      expect(result.current.showDeactivationWarning).toBe(true);
      expect(result.current.deactivationWarningMessage).toContain(
        'Usuários já cadastrados deste tipo continuam ativos'
      );

      // Salvar
      await act(async () => {
        const ok = await result.current.save();
        expect(ok).toBe(true);
      });

      // PUT contém apenas psychologistEnabled e psychopedagogueEnabled
      expect(putPayload).toEqual({
        psychologistEnabled: false,
        psychopedagogueEnabled: true,
      });
      expect(putPayload.socialWorkEnabled).toBeUndefined();
    });
  });

  describe('Varredura de marca e hex nos arquivos novos de gestão escolar (Requirements: 14.1, 14.7)', () => {
    const rootDir = path.resolve(__dirname, '../../..');
    const filesToScan = [
      'source/model/entities/gestao-escola/index.ts',
      'source/model/repositories/gestao-escola/GestaoEscolaRepository.ts',
      'source/infrastructure/gestao-escola/GestaoEscolaRepositoryImpl.ts',
      'source/view-model/gestao-escola/useUsuariosEscolaViewModel.ts',
      'source/view-model/gestao-escola/useConfiguracoesEscolaViewModel.ts',
      'source/view/screens/gestao-escola/UsuariosEscolaScreen.tsx',
      'source/view/screens/gestao-escola/ConfiguracoesEscolaScreen.tsx',
      'app/escola/usuarios/page.tsx',
      'app/escola/configuracoes/page.tsx',
    ];

    it.each(filesToScan)(
      'o arquivo %s não deve conter termos legados nem hexadecimais soltos',
      (relativeFilePath) => {
        const absolutePath = path.join(rootDir, relativeFilePath);
        if (!fs.existsSync(absolutePath)) {
          throw new Error(`Arquivo não encontrado: ${absolutePath}`);
        }
        const content = fs.readFileSync(absolutePath, 'utf-8');
        const violations = scan(content, relativeFilePath);
        expect(violations).toEqual([]);
      }
    );
  });
});
