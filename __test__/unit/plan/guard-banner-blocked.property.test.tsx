import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { PlanGuard } from '@/source/view/components/plan/PlanGuard';
import { PlanStatusBanner } from '@/source/view/components/plan/PlanStatusBanner';
import { PlanBlockedScreen } from '@/source/view/components/plan/PlanBlockedScreen';
import { canAccessFeature } from '@/source/view-model/plan/canAccessFeature';
import { PLAN_TEXTS } from '@/source/model/entities/plan/PlanTexts';
import type { FeatureId } from '@/source/model/entities/plan/FeatureMatrix';
import type { AuthUser } from '@/types/usuario';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';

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
let mockIsLoading = false;

jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: mockCurrentUser,
    isLoading: mockIsLoading,
    token: 'fake-token',
    logout: jest.fn(),
  }),
}));

describe('Feature: modulo-3-3-frontend-gating, Property 11 & Exemplos de PlanGuard, Banner e BlockedScreen', () => {
  const ALL_FEATURES: FeatureId[] = [
    'dashboard',
    'alunos',
    'alunosEscrita',
    'alunosImportacao',
    'escolas',
    'usuarios',
    'relatorios',
    'acompanhamentoBiopsicossocial',
    'acompanhamentoEstudoCaso',
    'estudoCaso',
    'pei',
    'paee',
    'livroRegistro',
    'questionarios',
    'triagem',
    'neckbook',
    'perfil',
    'usuariosEscola',
    'configuracoesEscola',
  ];

  const ROLES_LIST = [
    'admin',
    'teacher',
    'secretary',
    'psychologist',
    'psychopedagogue',
    'socialwork',
    'schooladmin',
    'autonomousprofessional',
  ];

  beforeEach(() => {
    mockReplace.mockClear();
    mockToast.mockClear();
    mockCurrentUser = null;
    mockIsLoading = false;
  });

  afterEach(() => {
    cleanup();
  });

  test('Property 11: PlanGuard redireciona sse não há acesso (scope=all)', () => {
    fc.assert(
      fc.property(
        fc.option(fc.constantFrom<PlanType>('Standard', 'Golden', 'Empresa', 'Publico'), { nil: undefined }),
        fc.option(fc.constantFrom<SubscriptionStatus>('Active', 'PastDue', 'Suspended', 'Cancelled'), { nil: undefined }),
        fc.subarray(ROLES_LIST),
        fc.constantFrom<FeatureId>(...ALL_FEATURES),
        (planType, planStatus, roles, feature) => {
          cleanup();
          mockReplace.mockClear();
          mockToast.mockClear();

          mockCurrentUser = {
            id: 'u-1',
            fullName: 'Test User',
            email: 'test@example.com',
            roles,
            planType,
            planStatus,
          } as AuthUser;
          mockIsLoading = false;

          const isAllowed = canAccessFeature(planType, planStatus, roles, feature);

          render(
            <PlanGuard feature={feature} redirectTo="/dashboard">
              <div data-testid="protected-content">Content</div>
            </PlanGuard>
          );

          if (isAllowed) {
            expect(mockReplace).not.toHaveBeenCalled();
            expect(screen.getByTestId('protected-content')).not.toBeNull();
          } else {
            expect(mockReplace).toHaveBeenCalledWith('/dashboard');
            expect(mockToast).toHaveBeenCalled();
            expect(screen.queryByTestId('protected-content')).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('PlanGuard com scope="privatePlans" não restringe plano Público nem Admin', () => {
    mockCurrentUser = {
      id: 'u-admin',
      fullName: 'Admin User',
      email: 'admin@example.com',
      roles: ['admin'],
      planType: 'Publico',
      planStatus: 'Active',
    } as AuthUser;

    render(
      <PlanGuard feature="usuariosEscola" scope="privatePlans" redirectTo="/dashboard">
        <div data-testid="content">Allowed for public/admin</div>
      </PlanGuard>
    );

    expect(mockReplace).not.toHaveBeenCalled();
    expect(screen.getByTestId('content')).not.toBeNull();
  });

  test('Exemplo: PlanStatusBanner com role="status" em PastDue e oculto em Active', () => {
    mockCurrentUser = {
      id: 'u-1',
      fullName: 'Teacher',
      email: 't@example.com',
      roles: ['teacher'],
      planType: 'Standard',
      planStatus: 'PastDue',
    } as AuthUser;

    const { unmount } = render(<PlanStatusBanner />);
    const banner = screen.getByRole('status');
    expect(banner).not.toBeNull();
    expect(banner.getAttribute('aria-live')).toBe('polite');
    expect(screen.getByText(PLAN_TEXTS.banner.pastDue)).not.toBeNull();

    unmount();

    mockCurrentUser!.planStatus = 'Active';
    render(<PlanStatusBanner />);
    expect(screen.queryByRole('status')).toBeNull();
  });

  test('Exemplo: PlanBlockedScreen exibe mensagens corretas e link de perfil', () => {
    // Suspended
    const { unmount } = render(<PlanBlockedScreen status="Suspended" />);
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.suspended.title)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.suspended.message)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.perfilLink)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.logoutButton)).not.toBeNull();
    unmount();

    // Cancelled
    render(<PlanBlockedScreen status="Cancelled" />);
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.cancelled.title)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.blockedScreen.cancelled.message)).not.toBeNull();
  });
});
