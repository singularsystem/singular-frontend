import fc from 'fast-check';
import type { DashBoardFilters } from '@/lib/constants';
import type { PlanType } from '@/source/model/entities/plan/PlanType';
import type { SubscriptionStatus } from '@/source/model/entities/plan/SubscriptionStatus';
import type { DashboardSummary } from '@/types/estatisticas';

export const allPlans: (PlanType | undefined)[] = [
  'Standard',
  'Golden',
  'Empresa',
  'Publico',
  undefined,
];

export const allStatuses: (SubscriptionStatus | undefined)[] = [
  'Active',
  'PastDue',
  'Suspended',
  'Cancelled',
  undefined,
];

export const sampleRoles = [
  'admin',
  'teacher',
  'secretary',
  'socialwork',
  'psychologist',
  'psychopedagogue',
  'schooladmin',
  'autonomousprofessional',
  'coordinator',
  'principal',
  'municipalmanager',
];

export const RESTRICTED_REPORT_SCALAR_KEYS = [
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
] as const;

export const RESTRICTED_REPORT_MAP_KEYS = [
  'numberOfReportsPerMonth',
  'numberOfProfessionalsPerArea',
] as const;

export const RESTRICTED_GEO_SCALAR_KEYS = [
  'totalSchools',
  'totalConfiguredStudentsAcrossCities',
  'selectedCityRegisteredStudents',
  'selectedCityConfiguredStudents',
  'selectedCityCoveragePercentage',
] as const;

export const RESTRICTED_GEO_MAP_KEYS = [
  'numberOfStudentsPerSchool',
  'numberOfStudentsPerCity',
  'numberOfConfiguredTotalStudentsPerCity',
] as const;

export const ALL_RESTRICTED_SUMMARY_KEYS = [
  ...RESTRICTED_REPORT_SCALAR_KEYS,
  ...RESTRICTED_REPORT_MAP_KEYS,
  'reports',
  ...RESTRICTED_GEO_SCALAR_KEYS,
  ...RESTRICTED_GEO_MAP_KEYS,
] as const;

export const dashboardFiltersArb: fc.Arbitrary<DashBoardFilters> = fc.record({
  sex: fc.option(fc.constantFrom('Feminino', 'Masculino'), { nil: undefined }),
  state: fc.option(fc.constantFrom('PI', 'SP', 'CE'), { nil: undefined }),
  city: fc.option(fc.constantFrom('Piripiri', 'Teresina', 'São Paulo'), { nil: undefined }),
  schoolID: fc.option(fc.uuid(), { nil: undefined }),
  minimalAge: fc.option(fc.constantFrom('4', '6', '10'), { nil: undefined }),
  maximumAge: fc.option(fc.constantFrom('12', '15', '18'), { nil: undefined }),
  registrationType: fc.option(fc.constantFrom('AEE', 'Geral'), { nil: undefined }),
  disability: fc.option(fc.constantFrom('Baixa Visão', 'TEA'), { nil: undefined }),
  month: fc.option(fc.constantFrom('1', '6', '12'), { nil: undefined }),
  year: fc.option(fc.constantFrom('2025', '2026'), { nil: undefined }),
});

export function createCompleteDashboardSummary(): DashboardSummary {
  return {
    totalStudents: 10,
    totalPAEEs: 3,
    totalPEIsCompleted: 2,
    totalPAEEsCompleted: 2,
    totalCaseStudies: 4,
    totalCaseStudiesCompleted: 3,
    totalProcessesInProgress: 1,
    totalStudentsLastMonth: 2,
    totalPAEEsLast30Days: 1,
    totalPEIsLast30Days: 1,
    distributionPerGenre: { Feminino: 6, Masculino: 4 },
    typeOfRegistration: {
      AEE: 4,
      Transtornos: 1,
      TranstornosComDeficiencia: 1,
      TranstornosSemDeficiencia: 1,
      Geral: 5,
    },
    typeOfDisability: { 'Baixa Visão': 2 },
    studentsByAge: { '10': 5, '12': 5 },
    numberOfTotalRegistrationsPerMonth: { janeiro: 2 },
    numberOfAEERegistrationsPerMonth: { janeiro: 1 },
    totalReports: 3,
    totalReportsLast30Days: 1,
    totalBiopsychosocialReportsCompleted: 2,
    totalBiopsychosocialReportsInProgress: 1,
    totalBiopsychosocialReportsPendingSignature: 0,
    psychologistFinished: 1,
    psychologistInProgress: 0,
    psychologistSigned: 2,
    psychopedagogueFinished: 1,
    psychopedagogueInProgress: 0,
    psychopedagogueSigned: 2,
    socialWorkerFinished: 0,
    socialWorkerInProgress: 1,
    socialWorkerSigned: 1,
    numberOfReportsPerMonth: { janeiro: 1 },
    numberOfProfessionalsPerArea: {
      'Psicólogo(a)': 2,
      'Psicopedagogo(a)': 1,
      'Assistente Social': 1,
    },
    reports: [],
    totalSchools: 2,
    numberOfStudentsPerSchool: { 'Escola A': 10 },
    numberOfStudentsPerCity: { Piripiri: 10 },
    numberOfConfiguredTotalStudentsPerCity: { 'Piripiri - PI': 50 },
    totalConfiguredStudentsAcrossCities: 50,
    selectedCityRegisteredStudents: 10,
    selectedCityConfiguredStudents: 50,
    selectedCityCoveragePercentage: 20,
  };
}

export const summaryWithAbsentRestrictedKeysArb: fc.Arbitrary<{
  summary: Partial<DashboardSummary>;
  absentKeys: string[];
}> = fc.subarray([...ALL_RESTRICTED_SUMMARY_KEYS]).map((absentKeys) => {
  const summary: Record<string, unknown> = { ...createCompleteDashboardSummary() };
  for (const key of absentKeys) {
    delete summary[key];
  }
  return {
    summary: summary as Partial<DashboardSummary>,
    absentKeys,
  };
});
