import fc from 'fast-check';
import { FEATURE_MATRIX } from '@/source/model/entities/plan/FeatureMatrix';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import { allPlans, sampleRoles } from '../helpers/planGenerators';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 1: A visibilidade deriva da matriz e depende só do plano', () => {
  // Validates: Requirements 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.10, 2.1, 2.2, 2.3, 2.4, 4.1, 4.2, 7.1, 7.10
  test('Property 1: visibilidade coincide com FEATURE_MATRIX e depende apenas de planType (e role admin)', () => {
    expect(getDashboardVisibility.length).toBe(2);

    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        fc.subarray(sampleRoles),
        (planType, rolesA, rolesB) => {
          const vis = getDashboardVisibility(planType, rolesA);
          const isAdmin = rolesA.some((r) => r.toLowerCase() === 'admin');
          const isLegacy = isAdmin || !planType || planType === 'Publico';

          const bioPlans = FEATURE_MATRIX.relatoriosBio.plans;
          const geoPlans = FEATURE_MATRIX.escolas.plans;

          const expectedBio =
            isLegacy || bioPlans === 'all' || (planType ? bioPlans.includes(planType) : false);
          const expectedGeo =
            isLegacy || geoPlans === 'all' || (planType ? geoPlans.includes(planType) : false);

          // Grupo Recurso_Relatorio_Bio
          expect(vis.cardRelatoriosBio).toBe(expectedBio);
          expect(vis.chartRelatoriosPorMes).toBe(expectedBio);
          expect(vis.chartProfissionais).toBe(expectedBio);
          expect(vis.tabRelatorios).toBe(expectedBio);
          expect(vis.pdfResumoRelatorios).toBe(expectedBio);
          expect(vis.pdfRelatoriosPorMes).toBe(expectedBio);
          expect(vis.pdfProfissionais).toBe(expectedBio);
          expect(vis.pdfRelatoriosRecentes).toBe(expectedBio);

          // Grupo Recurso_Geografico
          expect(vis.cardTotalAlunosMunicipios).toBe(expectedGeo);
          expect(vis.cardComparativoMunicipio).toBe(expectedGeo);
          expect(vis.cardEscolas).toBe(expectedGeo);
          expect(vis.chartPorMunicipio).toBe(expectedGeo);
          expect(vis.chartPorEscola).toBe(expectedGeo);
          expect(vis.filterEstado).toBe(expectedGeo);
          expect(vis.filterMunicipio).toBe(expectedGeo);
          expect(vis.filterEscola).toBe(expectedGeo);
          expect(vis.formTotalMunicipio).toBe(expectedGeo);
          expect(vis.pdfAlunosPorMunicipio).toBe(expectedGeo);
          expect(vis.pdfTotalConfiguradoPorMunicipio).toBe(expectedGeo);
          expect(vis.pdfAlunosPorEscola).toBe(expectedGeo);
          expect(vis.pdfResumoEscolas).toBe(expectedGeo);
          expect(vis.pdfResumoMunicipios).toBe(expectedGeo);
          expect(vis.pdfComparativo).toBe(expectedGeo);
          expect(vis.pdfCabecalhoGeografico).toBe(expectedGeo);
          expect(vis.fetchGeografia).toBe(expectedGeo);
          expect(vis.sendGeographicFilters).toBe(expectedGeo);

          // Grupo fixo
          expect(vis.alwaysCards).toBe(true);
          expect(vis.alwaysCharts).toBe(true);
          expect(vis.alwaysFilters).toBe(true);

          // UsageBlock
          const expectedUsage =
            !isAdmin && (planType === 'Standard' || planType === 'Golden' || planType === 'Empresa');
          expect(vis.usageBlock).toBe(expectedUsage);
          expect(vis.hidesEmptyProfessionals).toBe(!isLegacy);

          // Independência de roles (exceto admin)
          const hasAdminA = rolesA.some((r) => r.toLowerCase() === 'admin');
          const hasAdminB = rolesB.some((r) => r.toLowerCase() === 'admin');
          if (!hasAdminA && !hasAdminB) {
            expect(getDashboardVisibility(planType, rolesB)).toEqual(vis);
          }

          // Roles ausentes de relatoriosBio.roles e escolas.roles em Público mantêm tudo ativo
          if (planType === 'Publico' || planType === undefined) {
            expect(getDashboardVisibility(planType, ['secretary', 'psychologist'])).toEqual(vis);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
