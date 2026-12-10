import { DASHBOARD_TEXTS } from '@/source/model/entities/dashboard/DashboardTexts';
import type {
  DashboardSectionId,
  DashboardTab,
  DashboardTabId,
  DashboardTabRow,
  DashboardVisibility,
} from '@/source/model/entities/dashboard/DashboardVisibility';

export function getDashboardTabs(visibility: DashboardVisibility): DashboardTab[] {
  const tabs: DashboardTab[] = [];

  // Aba: Visão Geral
  const overviewRows: DashboardTabRow[] = [
    { cols: 3, sections: ['genero', 'matricula', 'deficiencia'] },
  ];
  if (visibility.chartPorEscola) {
    overviewRows.push({ cols: 2, sections: ['idade', 'porEscola'] });
  }
  tabs.push({
    id: 'overview',
    label: DASHBOARD_TEXTS.tabs.overview,
    rows: overviewRows,
  });

  // Aba: Análise
  const analyticsSections: DashboardSectionId[] = ['evolucao'];
  if (!visibility.chartPorEscola) {
    // Design B3 (Opção C): sem "Alunos por Escola", "Alunos por Idade" vai para "Análise" após "Evolução"
    analyticsSections.push('idade');
  }
  if (visibility.chartPorMunicipio) {
    analyticsSections.push('porMunicipio');
  }
  if (visibility.chartRelatoriosPorMes) {
    analyticsSections.push('relatoriosPorMes');
  }
  if (visibility.chartProfissionais) {
    analyticsSections.push('profissionais');
  }

  const analyticsRows: DashboardTabRow[] = [];
  for (let i = 0; i < analyticsSections.length; i += 2) {
    const slice = analyticsSections.slice(i, i + 2);
    if (slice.length > 0) {
      analyticsRows.push({ cols: 2, sections: slice });
    }
  }

  if (analyticsRows.length > 0) {
    tabs.push({
      id: 'analytics',
      label: DASHBOARD_TEXTS.tabs.analytics,
      rows: analyticsRows,
    });
  }

  // Aba: Relatórios
  if (visibility.tabRelatorios) {
    tabs.push({
      id: 'reports',
      label: DASHBOARD_TEXTS.tabs.reports,
      rows: [{ cols: 2, sections: ['relatoriosRecentes'] }],
    });
  }

  return tabs;
}

export function resolveActiveTab(
  stored: string | undefined | null,
  tabs: readonly DashboardTab[],
): DashboardTabId {
  if (stored && tabs.some((t) => t.id === stored)) {
    return stored as DashboardTabId;
  }
  return tabs[0]?.id ?? 'overview';
}
