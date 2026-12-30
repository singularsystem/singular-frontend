import * as fc from 'fast-check';
import { MENU_ITEMS } from '@/components/dashboard-nav';
import { canAccessFeature } from '@/source/view-model/plan/canAccessFeature';
import { isAdmin } from '@/source/infrastructure/common/config/roles';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';

describe('Feature: modulo-3-3-frontend-gating, Property 10: O menu é exatamente o conjunto de itens permitidos', () => {
  const ALL_ROLES = [
    'admin',
    'teacher',
    'secretary',
    'psychologist',
    'psychopedagogue',
    'socialwork',
    'schooladmin',
    'autonomousprofessional',
    'principal',
    'coordinator',
    'municipalmanager',
  ];

  function getVisibleMenuItems(
    planType: PlanType | undefined,
    planStatus: SubscriptionStatus | undefined,
    roles: string[]
  ) {
    if (!roles || roles.length === 0) return [];

    const filteredItems: any[] = [];

    for (const item of MENU_ITEMS) {
      if (item.children) {
        const visibleChildren = item.children.filter((child) =>
          canAccessFeature(planType, planStatus, roles, child.feature)
        );
        if (visibleChildren.length > 0) {
          filteredItems.push({
            ...item,
            children: visibleChildren,
          });
        }
      } else if (item.feature) {
        if (canAccessFeature(planType, planStatus, roles, item.feature)) {
          filteredItems.push(item);
        }
      }
    }

    if (isAdmin(roles)) {
      const neckbookItem = {
        title: 'Neckbook',
        href: '/admin/neckbook-cotas',
      };
      const helpIndex = filteredItems.findIndex(
        (item) => item.href === '/ajuda' || item.title === 'Central de Ajuda'
      );
      if (helpIndex !== -1) {
        filteredItems.splice(helpIndex, 0, neckbookItem);
      } else {
        filteredItems.push(neckbookItem);
      }
    }

    return filteredItems;
  }

  test('Property 10: para qualquer usuário, todo item no menu tem canAccessFeature verdadeiro e Professor Regular sse ao menos 1 filho permitido', () => {
    fc.assert(
      fc.property(
        fc.option(fc.constantFrom<PlanType>('Standard', 'Golden', 'Empresa', 'Publico'), { nil: undefined }),
        fc.option(fc.constantFrom<SubscriptionStatus>('Active', 'PastDue', 'Suspended', 'Cancelled'), { nil: undefined }),
        fc.subarray(ALL_ROLES, { minLength: 1 }),
        (planType, planStatus, roles) => {
          const menu = getVisibleMenuItems(planType, planStatus, roles);

          for (const item of menu) {
            if (item.title === 'Neckbook') {
              expect(isAdmin(roles)).toBe(true);
              continue;
            }

            if (item.title === 'Professor Regular') {
              // Must have at least 1 child
              expect(item.children).toBeDefined();
              expect(item.children.length).toBeGreaterThan(0);
              for (const child of item.children) {
                expect(canAccessFeature(planType, planStatus, roles, child.feature)).toBe(true);
              }
            } else if (item.feature) {
              expect(canAccessFeature(planType, planStatus, roles, item.feature)).toBe(true);
            }
          }

          // Check if any item not in menu actually had permission
          for (const originalItem of MENU_ITEMS) {
            if (originalItem.title === 'Professor Regular' && originalItem.children) {
              const allowedChildren = originalItem.children.filter((c) =>
                canAccessFeature(planType, planStatus, roles, c.feature)
              );
              const inMenu = menu.some((m) => m.title === 'Professor Regular');
              expect(inMenu).toBe(allowedChildren.length > 0);
            } else if (originalItem.feature) {
              const shouldBeVisible = canAccessFeature(planType, planStatus, roles, originalItem.feature);
              const inMenu = menu.some((m) => m.feature === originalItem.feature);
              expect(inMenu).toBe(shouldBeVisible);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Exemplos específicos de regras de menu', () => {
    // 1. Planos privados ocultam "Escolas" (exceto Admin)
    const standardTeacher = getVisibleMenuItems('Standard', 'Active', ['teacher']);
    expect(standardTeacher.some((i) => i.title === 'Escolas')).toBe(false);

    const goldenTeacher = getVisibleMenuItems('Golden', 'Active', ['teacher', 'autonomousprofessional']);
    expect(goldenTeacher.some((i) => i.title === 'Escolas')).toBe(false);

    const empresaSchoolAdmin = getVisibleMenuItems('Empresa', 'Active', ['schooladmin']);
    expect(empresaSchoolAdmin.some((i) => i.title === 'Escolas')).toBe(false);

    // 2. SchoolAdmin da Empresa vê "Usuários da Escola" e "Configurações da Escola"
    expect(empresaSchoolAdmin.some((i) => i.title === 'Usuários da Escola')).toBe(true);
    expect(empresaSchoolAdmin.some((i) => i.title === 'Configurações da Escola')).toBe(true);

    // 3. Público e Admin veem "Escolas"
    const publicSecretary = getVisibleMenuItems('Publico', 'Active', ['secretary']);
    expect(publicSecretary.some((i) => i.title === 'Escolas')).toBe(true);

    const admin = getVisibleMenuItems('Publico', 'Active', ['admin']);
    expect(admin.some((i) => i.title === 'Escolas')).toBe(true);
    expect(admin.some((i) => i.title === 'Neckbook')).toBe(true);
  });
});
