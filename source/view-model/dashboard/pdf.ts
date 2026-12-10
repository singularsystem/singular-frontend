import type { DashBoardFilters } from '@/lib/constants';
import { DASHBOARD_TEXTS } from '@/source/model/entities/dashboard/DashboardTexts';
import type {
  DashboardPdfHeaderField,
  DashboardPdfSectionId,
  DashboardVisibility,
} from '@/source/model/entities/dashboard/DashboardVisibility';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import { getDashboardVisibility } from './getDashboardVisibility';

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function getDashboardPdfSections(
  visibility: DashboardVisibility,
  showComparativoMunicipio = false,
): DashboardPdfSectionId[] {
  const sections: DashboardPdfSectionId[] = [
    'resumo_total_alunos',
    'resumo_aee',
    'resumo_transtornos',
  ];

  if (visibility.pdfResumoRelatorios) {
    sections.push('resumo_relatorios_bio');
  }

  sections.push('resumo_estudos_caso');

  if (visibility.pdfResumoEscolas) {
    sections.push('resumo_escolas');
  }

  if (visibility.pdfResumoMunicipios) {
    sections.push('resumo_total_municipios');
  }

  if (visibility.pdfComparativo && showComparativoMunicipio) {
    sections.push('resumo_comparativo', 'resumo_cobertura_municipio');
  }

  sections.push('genero', 'matricula', 'deficiencia', 'idade');

  if (visibility.pdfAlunosPorEscola) {
    sections.push('porEscola');
  }

  if (visibility.pdfAlunosPorMunicipio) {
    sections.push('porMunicipio');
  }

  if (visibility.pdfTotalConfiguradoPorMunicipio) {
    sections.push('totalConfiguradoPorMunicipio');
  }

  sections.push('cadastrosTotaisPorMes', 'cadastrosAeePorMes');

  if (visibility.pdfRelatoriosPorMes) {
    sections.push('relatoriosPorMes');
  }

  if (visibility.pdfProfissionais) {
    sections.push('profissionais');
  }

  if (visibility.pdfRelatoriosRecentes) {
    sections.push('relatoriosRecentes');
  }

  return sections;
}

export interface PdfHeaderFieldWithRaw extends DashboardPdfHeaderField {
  rawValue: string;
}

export function getDashboardPdfHeader(
  planType: PlanType | undefined,
  roles: readonly string[] | undefined | null,
  filters: DashBoardFilters,
  ownerName: string | undefined | null,
  options?: {
    schoolLabel?: string;
    userFullName?: string | null;
  },
): PdfHeaderFieldWithRaw[] {
  const visibility = getDashboardVisibility(planType, roles);
  const fields: PdfHeaderFieldWithRaw[] = [];

  const push = (label: string, raw: string) => {
    fields.push({
      label,
      rawValue: raw,
      value: escapeHtml(raw),
    });
  };

  if (visibility.pdfCabecalhoGeografico) {
    push('Estado', filters.state ?? 'Todos');
    push('Município', filters.city ?? 'Todos');
    push('Escola', options?.schoolLabel ?? 'Todas');
  } else {
    const resolvedOwner =
      (ownerName && ownerName.trim()) ||
      (options?.userFullName && options.userFullName.trim()) ||
      '-';
    const ownerLabel =
      planType === 'Empresa' ? DASHBOARD_TEXTS.pdf.schoolLabel : DASHBOARD_TEXTS.pdf.ownerLabel;
    push(ownerLabel, resolvedOwner);
  }

  push('Gênero', filters.sex ?? 'Todos');
  push('Faixa etária', `${filters.minimalAge ?? '-'} a ${filters.maximumAge ?? '-'}`);
  push('Tipo de matrícula', filters.registrationType ?? 'Todos');
  push('Deficiência', filters.disability ?? 'Todas');
  push(
    'Mês',
    filters.month ? MONTH_NAMES[Number(filters.month) - 1] ?? 'Todos' : 'Todos',
  );
  push('Ano', filters.year ?? 'Todos');

  return fields;
}
