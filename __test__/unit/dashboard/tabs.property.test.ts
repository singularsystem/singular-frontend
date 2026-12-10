import fc from 'fast-check';
import { getDashboardTabs } from '@/source/view-model/dashboard/getDashboardTabs';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import { withDataPresence } from '@/source/view-model/dashboard/normalizeDashboardSummary';
import type { DashboardSectionId } from '@/source/model/entities/dashboard/DashboardVisibility';
import { allPlans, createCompleteDashboardSummary, sampleRoles } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 3: A composição das abas respeita a visibilidade', () => {
  // Validates: Requirements 3.1, 3.2, 3.3, 3.5, 3.6, 3.7, 3.9
  test('Property 3: nenhuma aba vazia, cada seção visível aparece uma única vez e Público preserva estrutura', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        fc.boolean(),
        (planType, roles, hasAreas) => {
          const baseVis = getDashboardVisibility(planType, roles);
          const summary = createCompleteDashboardSummary();
          if (!hasAreas) {
            summary.numberOfProfessionalsPerArea = {};
          }
          const vis = withDataPresence(baseVis, summary);
          const tabs = getDashboardTabs(vis);

          // Nenhuma aba sem seções
          for (const tab of tabs) {
            const totalSections = tab.rows.reduce((acc, r) => acc + r.sections.length, 0);
            expect(totalSections).toBeGreaterThan(0);
          }

          const allSections = tabs.flatMap((t) => t.rows.flatMap((r) => r.sections));
          // Sem duplicatas
          expect(new Set(allSections).size).toBe(allSections.length);

          const expectedVisible: DashboardSectionId[] = [
            'genero',
            'matricula',
            'deficiencia',
            'idade',
            'evolucao',
          ];
          if (vis.chartPorEscola) expectedVisible.push('porEscola');
          if (vis.chartPorMunicipio) expectedVisible.push('porMunicipio');
          if (vis.chartRelatoriosPorMes) expectedVisible.push('relatoriosPorMes');
          if (vis.chartProfissionais) expectedVisible.push('profissionais');
          if (vis.tabRelatorios) expectedVisible.push('relatoriosRecentes');

          expect(new Set(allSections)).toEqual(new Set(expectedVisible));

          const isAdmin = roles.some((r) => r.toLowerCase() === 'admin');
          if (isAdmin || !planType || planType === 'Publico') {
            expect(tabs.map((t) => t.id)).toEqual(['overview', 'analytics', 'reports']);
            expect(tabs[0].rows.map((r) => r.sections)).toEqual([
              ['genero', 'matricula', 'deficiencia'],
              ['idade', 'porEscola'],
            ]);
            expect(tabs[1].rows.map((r) => r.sections)).toEqual([
              ['evolucao', 'porMunicipio'],
              ['relatoriosPorMes', 'profissionais'],
            ]);
            expect(tabs[2].rows.map((r) => r.sections)).toEqual([['relatoriosRecentes']]);
          } else if (planType === 'Standard' || planType === 'Golden') {
            expect(tabs.map((t) => t.id)).toEqual(['overview', 'analytics']);
          } else if (planType === 'Empresa') {
            expect(tabs.map((t) => t.id)).toEqual(['overview', 'analytics', 'reports']);
            expect(allSections).not.toContain('porEscola');
            expect(allSections).not.toContain('porMunicipio');
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
