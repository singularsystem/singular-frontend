import type { DashboardVisibility } from '@/source/model/entities/dashboard/DashboardVisibility';
import { FEATURE_MATRIX } from '@/source/model/entities/plan/FeatureMatrix';
import type { PlanType } from '@/source/model/entities/plan/PlanType';

function planIncludes(plans: readonly PlanType[] | 'all', planType: PlanType): boolean {
  return plans === 'all' || plans.includes(planType);
}

function isPrivatePlan(planType: PlanType | undefined): boolean {
  return planType === 'Standard' || planType === 'Golden' || planType === 'Empresa';
}

function buildVisibility(opts: {
  bio: boolean;
  geo: boolean;
  usageBlock: boolean;
  hidesEmptyProfessionals: boolean;
}): DashboardVisibility {
  const { bio, geo, usageBlock, hidesEmptyProfessionals } = opts;

  return {
    // grupo Recurso_Relatorio_Bio
    cardRelatoriosBio: bio,
    chartRelatoriosPorMes: bio,
    chartProfissionais: bio,
    tabRelatorios: bio,
    pdfResumoRelatorios: bio,
    pdfRelatoriosPorMes: bio,
    pdfProfissionais: bio,
    pdfRelatoriosRecentes: bio,

    // grupo Recurso_Geografico
    cardTotalAlunosMunicipios: geo,
    cardComparativoMunicipio: geo,
    cardEscolas: geo,
    chartPorMunicipio: geo,
    chartPorEscola: geo,
    filterEstado: geo,
    filterMunicipio: geo,
    filterEscola: geo,
    formTotalMunicipio: geo,
    pdfAlunosPorMunicipio: geo,
    pdfTotalConfiguradoPorMunicipio: geo,
    pdfAlunosPorEscola: geo,
    pdfResumoEscolas: geo,
    pdfResumoMunicipios: geo,
    pdfComparativo: geo,
    pdfCabecalhoGeografico: geo,
    fetchGeografia: geo,
    sendGeographicFilters: geo,

    // grupo fixo
    alwaysCards: true,
    alwaysCharts: true,
    alwaysFilters: true,

    // fora da matriz
    usageBlock,
    hidesEmptyProfessionals,
  };
}

export function getDashboardVisibility(
  planType: PlanType | undefined,
  roles: readonly string[] | undefined | null,
): DashboardVisibility {
  const isAdmin = (roles ?? []).some(
    (r) => typeof r === 'string' && r.toLowerCase() === 'admin',
  );
  const isLegacy = isAdmin || !planType || planType === 'Publico';
  const bio = isLegacy || planIncludes(FEATURE_MATRIX.relatoriosBio.plans, planType);
  const geo = isLegacy || planIncludes(FEATURE_MATRIX.escolas.plans, planType);

  return buildVisibility({
    bio,
    geo,
    usageBlock: !isLegacy && isPrivatePlan(planType),
    hidesEmptyProfessionals: !isLegacy,
  });
}
