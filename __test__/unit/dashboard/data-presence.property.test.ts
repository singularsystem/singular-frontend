import fc from 'fast-check';
import { getDashboardVisibility } from '@/source/view-model/dashboard/getDashboardVisibility';
import {
  getBioReportItems,
  getProfessionalChartData,
  withDataPresence,
} from '@/source/view-model/dashboard/normalizeDashboardSummary';
import type { DashboardSummary } from '@/types/estatisticas';
import { allPlans, createCompleteDashboardSummary, sampleRoles } from '../helpers/planGenerators';

const AREAS = ['Psicólogo(a)', 'Psicopedagogo(a)', 'Assistente Social'] as const;

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 5: Gráficos e itens refletem só o que o backend enviou', () => {
  // Validates: Requirements 3.4, 3.10, 10.9
  test('Property 5: getProfessionalChartData, getBioReportItems e withDataPresence refletem apenas áreas enviadas', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        fc.option(fc.subarray([...AREAS]), { nil: undefined }),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        (planType, roles, presentAreas, hasPsych, hasPsychoped, hasSocial) => {
          const summary: Partial<DashboardSummary> = { ...createCompleteDashboardSummary() };

          if (presentAreas === undefined) {
            delete summary.numberOfProfessionalsPerArea;
          } else {
            const map: Record<string, number> = {};
            presentAreas.forEach((a, i) => {
              map[a] = i + 1;
            });
            summary.numberOfProfessionalsPerArea = map;
          }

          if (!hasPsych) {
            delete summary.psychologistSigned;
            delete summary.psychologistFinished;
            delete summary.psychologistInProgress;
          }
          if (!hasPsychoped) {
            delete summary.psychopedagogueSigned;
            delete summary.psychopedagogueFinished;
            delete summary.psychopedagogueInProgress;
          }
          if (!hasSocial) {
            delete summary.socialWorkerSigned;
            delete summary.socialWorkerFinished;
            delete summary.socialWorkerInProgress;
          }

          const chart = getProfessionalChartData(summary);
          expect(chart.labels).toEqual(presentAreas ?? []);
          if (!presentAreas || !presentAreas.includes('Assistente Social')) {
            expect(chart.labels).not.toContain('Assistente Social');
          }

          const bioItems = getBioReportItems(summary);
          const expectedIds: string[] = [];
          if (hasPsych) expectedIds.push('psychologist');
          if (hasPsychoped) expectedIds.push('psychopedagogue');
          if (hasSocial) expectedIds.push('socialWorker');
          expect(bioItems.map((i) => i.id)).toEqual(expectedIds);

          const baseVis = getDashboardVisibility(planType, roles);
          const eff = withDataPresence(baseVis, summary);
          const hasNoAreas = !presentAreas || presentAreas.length === 0;

          if (baseVis.hidesEmptyProfessionals && hasNoAreas) {
            expect(eff.chartProfissionais).toBe(false);
            expect(eff.pdfProfissionais).toBe(false);
          } else {
            expect(eff).toEqual(baseVis);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
