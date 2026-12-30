import React from 'react';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { canAccessFeature } from '@/source/view-model/plan/canAccessFeature';
import { getAccessMode, type AccessMode } from '@/source/view-model/plan/getAccessMode';
import {
  getAlunosWritePermissions,
  type AlunosWritePermissions,
} from '@/source/view-model/plan/getAlunosWritePermissions';
import { PlanGuard } from '@/source/view/components/plan/PlanGuard';
import type { AuthUser } from '@/types/usuario';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';
import type { QuotaState } from '@/source/view-model/plan/getQuotaState';

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: jest.fn(),
  }),
}));

const mockToast = jest.fn();
jest.mock('@/hooks/use-toast', () => ({
  toast: (args: any) => mockToast(args),
}));

let mockCurrentUser: AuthUser | null = null;
jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: mockCurrentUser,
    isLoading: false,
    token: 'fake-token',
    logout: jest.fn(),
  }),
}));

describe('Feature: modulo-3-3-frontend-gating, Property 17: Permissão de escrita de alunos combina feature, status e cota', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  const planArbitrary = fc.constantFrom<PlanType | undefined>(
    undefined,
    'Publico',
    'Standard',
    'Golden',
    'Empresa'
  );

  const statusArbitrary = fc.constantFrom<SubscriptionStatus | undefined>(
    undefined,
    'Active',
    'Trialing',
    'PastDue',
    'Canceled',
    'Unpaid',
    'Incomplete'
  );

  const roleArbitrary = fc.subarray([
    'Admin',
    'Secretary',
    'Teacher',
    'AutonomousProfessional',
    'SchoolAdmin',
    'Psychologist',
    'Psychopedagogue',
    'SocialWork',
  ]);

  const quotaStateArbitrary = fc.constantFrom<QuotaState>('normal', 'warning', 'limit');

  it('Property 17: canAccessFeature e getAlunosWritePermissions satisfazem os invariantes de escrita de alunos para quaisquer combinações (>= 100 iterações)', () => {
    fc.assert(
      fc.property(
        planArbitrary,
        statusArbitrary,
        roleArbitrary,
        quotaStateArbitrary,
        (planType, planStatus, roles, quotaState) => {
          const allowed = canAccessFeature(planType, planStatus, roles, 'alunosEscrita');
          const mode = getAccessMode(planStatus);
          const permissions: AlunosWritePermissions = getAlunosWritePermissions(
            allowed,
            mode,
            quotaState
          );

          const isPrivate =
            planType === 'Standard' || planType === 'Golden' || planType === 'Empresa';
          const isBlocked = mode === 'blocked';
          const isReadOnly = mode === 'readOnly' || isBlocked;
          const userRoles = roles.map((r) => r.toLowerCase());
          const isAdmin = userRoles.includes('admin');

          if (isAdmin) {
            expect(allowed).toBe(true);
          } else if (isPrivate) {
            // Em planos privados com status não bloqueado: allowed se e somente se roles incluem AutonomousProfessional ou SchoolAdmin
            const hasPrivateWriteRole =
              userRoles.includes('autonomousprofessional') || userRoles.includes('schooladmin');
            const expectedAllowed = !isBlocked && hasPrivateWriteRole;
            expect(allowed).toBe(expectedAllowed);

            // Teacher, Psychologist e Psychopedagogue sem AutonomousProfessional nunca recebem escrita em plano privado
            if (
              !userRoles.includes('autonomousprofessional') &&
              !userRoles.includes('schooladmin')
            ) {
              expect(allowed).toBe(false);
            }
          } else {
            // Em Público legado (ou planType ausente): permitido sse roles incluem Admin ou Secretary
            const hasLegacyRole = userRoles.includes('admin') || userRoles.includes('secretary');
            expect(allowed).toBe(hasLegacyRole);
          }

          // Invariantes de canEditOrRemove e canCreate
          if (!allowed) {
            expect(permissions.canWrite).toBe(false);
            expect(permissions.canCreate).toBe(false);
            expect(permissions.canEditOrRemove).toBe(false);
          } else {
            expect(permissions.canWrite).toBe(true);
            // canEditOrRemove é verdadeiro sse feature liberada e mode === 'full' (!isReadOnly)
            expect(permissions.canEditOrRemove).toBe(!isReadOnly);
            // canCreate é verdadeiro sse feature liberada, !isReadOnly e quotaState !== 'limit'
            expect(permissions.canCreate).toBe(!isReadOnly && quotaState !== 'limit');
          }
        }
      ),
      { numRuns: 150 }
    );
  });

  describe('Exemplos de escrita de alunos (Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.8, 17.9, 17.13)', () => {
    it('titular Standard (Teacher + AutonomousProfessional) com plano ativo pode criar e editar alunos', () => {
      const allowed = canAccessFeature(
        'Standard',
        'Active',
        ['Teacher', 'AutonomousProfessional'],
        'alunosEscrita'
      );
      expect(allowed).toBe(true);

      const perms = getAlunosWritePermissions(allowed, getAccessMode('Active'), 'normal');
      expect(perms.canWrite).toBe(true);
      expect(perms.canCreate).toBe(true);
      expect(perms.canEditOrRemove).toBe(true);
    });

    it('Teacher de Empresa (sem AutonomousProfessional) NÃO tem permissão de escrita de alunos', () => {
      const allowed = canAccessFeature('Empresa', 'Active', ['Teacher'], 'alunosEscrita');
      expect(allowed).toBe(false);

      const perms = getAlunosWritePermissions(allowed, getAccessMode('Active'), 'normal');
      expect(perms.canWrite).toBe(false);
      expect(perms.canCreate).toBe(false);
      expect(perms.canEditOrRemove).toBe(false);
    });

    it('SchoolAdmin de Empresa tem permissão de escrita de alunos', () => {
      const allowed = canAccessFeature('Empresa', 'Active', ['SchoolAdmin'], 'alunosEscrita');
      expect(allowed).toBe(true);

      const perms = getAlunosWritePermissions(allowed, getAccessMode('Active'), 'normal');
      expect(perms.canWrite).toBe(true);
      expect(perms.canCreate).toBe(true);
      expect(perms.canEditOrRemove).toBe(true);
    });

    it('PastDue desabilita canCreate e canEditOrRemove com justificativa', () => {
      const perms = getAlunosWritePermissions(true, 'readOnly', 'normal');
      expect(perms.canWrite).toBe(true);
      expect(perms.canCreate).toBe(false);
      expect(perms.canEditOrRemove).toBe(false);
      expect(perms.createDisabledReason).toContain('Assinatura vencida');
      expect(perms.editDisabledReason).toContain('Assinatura vencida');
    });

    it('limite de cota (limit) desabilita apenas canCreate mantendo canEditOrRemove', () => {
      const perms = getAlunosWritePermissions(true, 'full', 'limit');
      expect(perms.canWrite).toBe(true);
      expect(perms.canCreate).toBe(false);
      expect(perms.canEditOrRemove).toBe(true);
      expect(perms.createDisabledReason).toContain('Limite de alunos atingido');
      expect(perms.editDisabledReason).toBeUndefined();
    });

    it('PlanGuard scope="privatePlans" redireciona Teacher de Empresa para /alunos', () => {
      mockCurrentUser = {
        id: 'u-emp-t',
        email: 't@empresa.com',
        roles: ['Teacher'],
        planType: 'Empresa',
        planStatus: 'Active',
      } as AuthUser;

      render(
        <PlanGuard feature="alunosEscrita" scope="privatePlans" redirectTo="/alunos">
          <div data-testid="protected-content">Conteúdo Protegido</div>
        </PlanGuard>
      );

      expect(mockReplace).toHaveBeenCalledWith('/alunos');
    });

    it('PlanGuard scope="privatePlans" NÃO redireciona usuário em plano Público ou Admin', () => {
      mockCurrentUser = {
        id: 'u-pub-t',
        email: 't@publico.com',
        roles: ['Teacher'],
        planType: 'Publico',
        planStatus: 'Active',
      } as AuthUser;

      render(
        <PlanGuard feature="alunosEscrita" scope="privatePlans" redirectTo="/alunos">
          <div data-testid="protected-content">Conteúdo Protegido</div>
        </PlanGuard>
      );

      // scope="privatePlans" só atua em planos privados; em Público não atua
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });
});
