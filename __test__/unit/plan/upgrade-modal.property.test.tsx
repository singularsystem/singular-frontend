import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { UpgradeModal, isValidHttpUrl } from '@/source/view/components/plan/UpgradeModal';
import { env } from '@/source/infrastructure/common/config/env';
import { PLAN_TEXTS } from '@/source/model/entities/plan/PlanTexts';
import type { PlanBlockEvent } from '@/source/model/entities/plan/BlockNoticeType';

describe('Feature: modulo-3-3-frontend-gating, Property 16 & Exemplos de UpgradeModal', () => {
  const originalEnvUrl = env.checkoutUrl;

  afterEach(() => {
    cleanup();
    (env as any).checkoutUrl = originalEnvUrl;
  });

  test('Property 16: UpgradeModal só oferece link de checkout com target _blank quando a URL é válida http/https', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.webUrl({ validTargets: ['http', 'https'] }),
          fc.constant(''),
          fc.constant('ftp://files.example.com'),
          fc.constant('not-a-url'),
          fc.constant('javascript:alert(1)'),
          fc.string()
        ),
        (testUrl) => {
          cleanup();
          (env as any).checkoutUrl = testUrl;

          const event: PlanBlockEvent = {
            type: 'quota',
            status: 402,
            errorCode: 'PLAN_QUOTA_EXCEEDED',
            data: { current: 5, max: 5 },
          };

          render(
            <UpgradeModal open={true} notice={event} onClose={() => {}} />
          );

          const isExpectedValid = isValidHttpUrl(testUrl);
          const link = document.body.querySelector('a');

          if (isExpectedValid) {
            expect(link).not.toBeNull();
            expect(link?.getAttribute('href')).toBe(testUrl);
            expect(link?.getAttribute('target')).toBe('_blank');
            expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
          } else {
            expect(link).toBeNull();
            const disabledBtn = screen.getByRole('button', { name: PLAN_TEXTS.modal.cta.upgrade }) as HTMLButtonElement;
            expect(disabledBtn.disabled).toBe(true);
            expect(screen.getByText(PLAN_TEXTS.modal.cta.unavailable)).not.toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Exemplo: quota exibe mensagem com 5 de 5 e tabela comparativa', () => {
    (env as any).checkoutUrl = 'https://checkout.example.com';
    const event: PlanBlockEvent = {
      type: 'quota',
      status: 402,
      errorCode: 'PLAN_QUOTA_EXCEEDED',
      data: { current: 5, max: 5 },
    };

    render(<UpgradeModal open={true} notice={event} onClose={() => {}} />);

    expect(screen.getByText(PLAN_TEXTS.modal.quota.title)).not.toBeNull();
    expect(screen.getByText(/5 de 5 alunos/)).not.toBeNull();
    // Comparative table headers
    expect(screen.getByText('Standard')).not.toBeNull();
    expect(screen.getByText('Golden')).not.toBeNull();
    expect(screen.getByText('Empresa')).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.comparison.standardCaseQuota)).not.toBeNull();
  });

  test('Exemplo: userLimit exibe mensagem com 10 de 10 e tabela comparativa', () => {
    (env as any).checkoutUrl = 'https://checkout.example.com';
    const event: PlanBlockEvent = {
      type: 'userLimit',
      status: 402,
      errorCode: 'USER_LIMIT_EXCEEDED',
      data: { current: 10, max: 10 },
    };

    render(<UpgradeModal open={true} notice={event} onClose={() => {}} />);

    expect(screen.getByText(PLAN_TEXTS.modal.userLimit.title)).not.toBeNull();
    expect(screen.getByText(/10 de 10 usuários/)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.comparison.standardCaseQuota)).not.toBeNull();
  });

  test('Exemplo: featureUnavailable exibe mensagem e tabela comparativa', () => {
    (env as any).checkoutUrl = 'https://checkout.example.com';
    const event: PlanBlockEvent = {
      type: 'featureUnavailable',
      status: 403,
      errorCode: 'PLAN_FEATURE_UNAVAILABLE',
    };

    render(<UpgradeModal open={true} notice={event} onClose={() => {}} />);

    expect(screen.getByText(PLAN_TEXTS.modal.featureUnavailable.title)).not.toBeNull();
    expect(screen.getByText(PLAN_TEXTS.modal.featureUnavailable.message)).not.toBeNull();
    expect(screen.getByText('Standard')).not.toBeNull();
  });

  test('Exemplo: pastDue, suspended e cancelled exibem aviso de regularização sem tabela comparativa', () => {
    (env as any).checkoutUrl = 'https://checkout.example.com';
    const types: ('pastDue' | 'suspended' | 'cancelled')[] = ['pastDue', 'suspended', 'cancelled'];

    for (const type of types) {
      cleanup();
      const event: PlanBlockEvent = {
        type,
        status: 403,
        errorCode: `SUBSCRIPTION_${type.toUpperCase()}`,
      };

      render(<UpgradeModal open={true} notice={event} onClose={() => {}} />);

      expect(screen.getByText(PLAN_TEXTS.modal[type].title)).not.toBeNull();
      expect(screen.getByText(PLAN_TEXTS.modal[type].message)).not.toBeNull();
      expect(screen.getByText(PLAN_TEXTS.modal.cta.regularize)).not.toBeNull();

      // No comparison table
      expect(document.body.querySelector('table')).toBeNull();
    }
  });

  test('Exemplo: acessibilidade com aria-labelledby e aria-describedby', () => {
    const event: PlanBlockEvent = {
      type: 'quota',
      status: 402,
      errorCode: 'PLAN_QUOTA_EXCEEDED',
      data: { current: 3, max: 5 },
    };

    render(<UpgradeModal open={true} notice={event} onClose={() => {}} />);
    const dialogContent = document.body.querySelector('[aria-labelledby="upgrade-modal-title"]');

    expect(dialogContent).not.toBeNull();
    expect(dialogContent?.getAttribute('aria-describedby')).toBe('upgrade-modal-description');
  });
});
