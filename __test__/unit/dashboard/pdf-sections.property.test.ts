import fc from 'fast-check';
import { DASHBOARD_TEXTS } from '@/source/model/entities/dashboard/DashboardTexts';
import type { DashboardPdfSectionId } from '@/source/model/entities/dashboard/DashboardVisibility';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import { withDataPresence } from '@/source/view-model/dashboard/normalizeDashboardSummary';
import { getDashboardPdfSections } from '@/source/view-model/dashboard/pdf';
import { allPlans, createCompleteDashboardSummary, sampleRoles } from '../helpers/planGenerators';
import { PUBLIC_PDF_SECTIONS_BASELINE } from './pdf-public-baseline.fixture';

function mapSectionIdToTitle(id: DashboardPdfSectionId): string {
  if (id in DASHBOARD_TEXTS.pdf.summaryTitles) {
    return DASHBOARD_TEXTS.pdf.summaryTitles[
      id as keyof typeof DASHBOARD_TEXTS.pdf.summaryTitles
    ];
  }
  return DASHBOARD_TEXTS.pdf.sectionTitles[
    id as keyof typeof DASHBOARD_TEXTS.pdf.sectionTitles
  ];
}

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 7: O PDF nunca contém seção que a tela esconde', () => {
  // Validates: Requirements 1.11, 5.1, 5.2, 5.3, 5.4, 5.8, 5.9, 15.2
  test('Property 7: seções do PDF são subconjunto da visibilidade da tela e Público coincide com baseline', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        fc.boolean(),
        fc.boolean(),
        (planType, roles, hasAreas, showComparativo) => {
          const baseVis = getDashboardVisibility(planType, roles);
          const summary = createCompleteDashboardSummary();
          if (!hasAreas) {
            summary.numberOfProfessionalsPerArea = {};
          }
          const vis = withDataPresence(baseVis, summary);
          const sections = getDashboardPdfSections(vis, showComparativo);

          expect(sections.includes('resumo_relatorios_bio')).toBe(vis.pdfResumoRelatorios);
          expect(sections.includes('resumo_escolas')).toBe(vis.pdfResumoEscolas);
          expect(sections.includes('resumo_total_municipios')).toBe(vis.pdfResumoMunicipios);
          expect(sections.includes('resumo_comparativo')).toBe(
            vis.pdfComparativo && showComparativo,
          );
          expect(sections.includes('resumo_cobertura_municipio')).toBe(
            vis.pdfComparativo && showComparativo,
          );
          expect(sections.includes('porEscola')).toBe(vis.pdfAlunosPorEscola);
          expect(sections.includes('porMunicipio')).toBe(vis.pdfAlunosPorMunicipio);
          expect(sections.includes('totalConfiguradoPorMunicipio')).toBe(
            vis.pdfTotalConfiguradoPorMunicipio,
          );
          expect(sections.includes('relatoriosPorMes')).toBe(vis.pdfRelatoriosPorMes);
          expect(sections.includes('profissionais')).toBe(vis.pdfProfissionais);
          expect(sections.includes('relatoriosRecentes')).toBe(vis.pdfRelatoriosRecentes);

          // Paridade tela <-> PDF
          if (!vis.chartPorEscola) expect(sections).not.toContain('porEscola');
          if (!vis.chartPorMunicipio) expect(sections).not.toContain('porMunicipio');
          if (!vis.chartRelatoriosPorMes) expect(sections).not.toContain('relatoriosPorMes');
          if (!vis.chartProfissionais) expect(sections).not.toContain('profissionais');
          if (!vis.tabRelatorios) expect(sections).not.toContain('relatoriosRecentes');

          const isAdmin = roles.some((r) => r.toLowerCase() === 'admin');
          if ((isAdmin || !planType || planType === 'Publico') && showComparativo) {
            expect(sections.map(mapSectionIdToTitle)).toEqual([...PUBLIC_PDF_SECTIONS_BASELINE]);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
