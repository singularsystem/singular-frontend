import type { DashboardVisibility } from '@/source/model/entities/dashboard/DashboardVisibility';
import type { DashboardSummary } from '@/types/estatisticas';

export const RESTRICTED_SUMMARY_KEYS = [
  'totalReports',
  'totalReportsLast30Days',
  'totalBiopsychosocialReportsCompleted',
  'totalBiopsychosocialReportsInProgress',
  'totalBiopsychosocialReportsPendingSignature',
  'psychologistFinished',
  'psychologistInProgress',
  'psychologistSigned',
  'psychopedagogueFinished',
  'psychopedagogueInProgress',
  'psychopedagogueSigned',
  'socialWorkerFinished',
  'socialWorkerInProgress',
  'socialWorkerSigned',
  'numberOfReportsPerMonth',
  'numberOfProfessionalsPerArea',
  'reports',
  'totalSchools',
  'numberOfStudentsPerSchool',
  'numberOfStudentsPerCity',
  'numberOfConfiguredTotalStudentsPerCity',
  'totalConfiguredStudentsAcrossCities',
  'selectedCityRegisteredStudents',
  'selectedCityConfiguredStudents',
  'selectedCityCoveragePercentage',
] as const;

export interface NormalizedDashboardSummary extends Required<Omit<DashboardSummary, 'tenantOwnerName'>> {
  tenantOwnerName?: string;
  absent: ReadonlySet<string>;
}

function toFiniteNumber(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : 0;
}

function toNumberRecord(val: unknown): Record<string, number> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return {};
  }
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    out[k] = toFiniteNumber(v);
  }
  return out;
}

export function normalizeDashboardSummary(
  raw: Partial<DashboardSummary> | null | undefined,
): NormalizedDashboardSummary {
  const absent = new Set<string>();
  const src = (raw ?? {}) as Record<string, unknown>;

  for (const key of RESTRICTED_SUMMARY_KEYS) {
    if (src[key] === undefined || src[key] === null) {
      absent.add(key);
    }
  }

  return {
    totalStudents: toFiniteNumber(src.totalStudents),
    totalPAEEs: toFiniteNumber(src.totalPAEEs),
    totalPEIsCompleted: toFiniteNumber(src.totalPEIsCompleted),
    totalPAEEsCompleted: toFiniteNumber(src.totalPAEEsCompleted),
    totalCaseStudies: toFiniteNumber(src.totalCaseStudies),
    totalCaseStudiesCompleted: toFiniteNumber(src.totalCaseStudiesCompleted),
    totalProcessesInProgress: toFiniteNumber(src.totalProcessesInProgress),
    totalStudentsLastMonth: toFiniteNumber(src.totalStudentsLastMonth),
    totalPAEEsLast30Days: toFiniteNumber(src.totalPAEEsLast30Days),
    totalPEIsLast30Days: toFiniteNumber(src.totalPEIsLast30Days),
    distributionPerGenre: toNumberRecord(src.distributionPerGenre),
    typeOfRegistration: toNumberRecord(src.typeOfRegistration),
    typeOfDisability: toNumberRecord(src.typeOfDisability),
    studentsByAge: toNumberRecord(src.studentsByAge),
    numberOfTotalRegistrationsPerMonth: toNumberRecord(src.numberOfTotalRegistrationsPerMonth),
    numberOfAEERegistrationsPerMonth: toNumberRecord(src.numberOfAEERegistrationsPerMonth),

    totalReports: toFiniteNumber(src.totalReports),
    totalReportsLast30Days: toFiniteNumber(src.totalReportsLast30Days),
    totalBiopsychosocialReportsCompleted: toFiniteNumber(src.totalBiopsychosocialReportsCompleted),
    totalBiopsychosocialReportsInProgress: toFiniteNumber(src.totalBiopsychosocialReportsInProgress),
    totalBiopsychosocialReportsPendingSignature: toFiniteNumber(
      src.totalBiopsychosocialReportsPendingSignature,
    ),
    psychologistFinished: toFiniteNumber(src.psychologistFinished),
    psychologistInProgress: toFiniteNumber(src.psychologistInProgress),
    psychologistSigned: toFiniteNumber(src.psychologistSigned),
    psychopedagogueFinished: toFiniteNumber(src.psychopedagogueFinished),
    psychopedagogueInProgress: toFiniteNumber(src.psychopedagogueInProgress),
    psychopedagogueSigned: toFiniteNumber(src.psychopedagogueSigned),
    socialWorkerFinished: toFiniteNumber(src.socialWorkerFinished),
    socialWorkerInProgress: toFiniteNumber(src.socialWorkerInProgress),
    socialWorkerSigned: toFiniteNumber(src.socialWorkerSigned),
    numberOfReportsPerMonth: toNumberRecord(src.numberOfReportsPerMonth),
    numberOfProfessionalsPerArea: toNumberRecord(src.numberOfProfessionalsPerArea),
    reports: Array.isArray(src.reports) ? src.reports : [],

    totalSchools: toFiniteNumber(src.totalSchools),
    numberOfStudentsPerSchool: toNumberRecord(src.numberOfStudentsPerSchool),
    numberOfStudentsPerCity: toNumberRecord(src.numberOfStudentsPerCity),
    numberOfConfiguredTotalStudentsPerCity: toNumberRecord(
      src.numberOfConfiguredTotalStudentsPerCity,
    ),
    totalConfiguredStudentsAcrossCities: toFiniteNumber(src.totalConfiguredStudentsAcrossCities),
    selectedCityRegisteredStudents: toFiniteNumber(src.selectedCityRegisteredStudents),
    selectedCityConfiguredStudents: toFiniteNumber(src.selectedCityConfiguredStudents),
    selectedCityCoveragePercentage: toFiniteNumber(src.selectedCityCoveragePercentage),

    tenantOwnerName: typeof src.tenantOwnerName === 'string' ? src.tenantOwnerName : undefined,
    absent,
  };
}

export interface ProfessionalChartData {
  labels: string[];
  values: number[];
}

export function getProfessionalChartData(
  summary: Partial<DashboardSummary> | null | undefined,
): ProfessionalChartData {
  const map = summary?.numberOfProfessionalsPerArea;
  if (!map || typeof map !== 'object' || Array.isArray(map)) {
    return { labels: [], values: [] };
  }
  const labels = Object.keys(map);
  const values = labels.map((label) => toFiniteNumber(map[label]));
  return { labels, values };
}

export type BioReportAreaId = 'psychologist' | 'psychopedagogue' | 'socialWorker';

export interface BioReportItem {
  id: BioReportAreaId;
  label: string;
  signed: number;
  finished: number;
  inProgress: number;
}

function hasAnyNumber(vals: Array<number | undefined | null>): boolean {
  return vals.some((v) => typeof v === 'number' && Number.isFinite(v));
}

export function getBioReportItems(
  summary: Partial<DashboardSummary> | null | undefined,
): BioReportItem[] {
  if (!summary) {
    return [];
  }

  const items: BioReportItem[] = [];

  if (
    hasAnyNumber([
      summary.psychologistSigned,
      summary.psychologistFinished,
      summary.psychologistInProgress,
    ])
  ) {
    items.push({
      id: 'psychologist',
      label: 'Psicólogo(a)',
      signed: toFiniteNumber(summary.psychologistSigned),
      finished: toFiniteNumber(summary.psychologistFinished),
      inProgress: toFiniteNumber(summary.psychologistInProgress),
    });
  }

  if (
    hasAnyNumber([
      summary.psychopedagogueSigned,
      summary.psychopedagogueFinished,
      summary.psychopedagogueInProgress,
    ])
  ) {
    items.push({
      id: 'psychopedagogue',
      label: 'Psicopedagogo(a)',
      signed: toFiniteNumber(summary.psychopedagogueSigned),
      finished: toFiniteNumber(summary.psychopedagogueFinished),
      inProgress: toFiniteNumber(summary.psychopedagogueInProgress),
    });
  }

  if (
    hasAnyNumber([
      summary.socialWorkerSigned,
      summary.socialWorkerFinished,
      summary.socialWorkerInProgress,
    ])
  ) {
    items.push({
      id: 'socialWorker',
      label: 'Assistente Social',
      signed: toFiniteNumber(summary.socialWorkerSigned),
      finished: toFiniteNumber(summary.socialWorkerFinished),
      inProgress: toFiniteNumber(summary.socialWorkerInProgress),
    });
  }

  return items;
}

export function withDataPresence(
  visibility: DashboardVisibility,
  summary: Partial<DashboardSummary> | null | undefined,
): DashboardVisibility {
  if (!visibility.hidesEmptyProfessionals) {
    return visibility;
  }

  const { labels } = getProfessionalChartData(summary);
  if (labels.length === 0) {
    return {
      ...visibility,
      chartProfissionais: false,
      pdfProfissionais: false,
    };
  }

  return visibility;
}
