import React from "react";
import { render, cleanup } from "@testing-library/react";
import { DashboardScreen } from "@/source/view/screens/dashboard/DashboardScreen";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import type { AuthUser } from "@/types/usuario";
import type { DashboardSummary } from "@/types/estatisticas";

let mockUser: AuthUser | null = null;
let mockState: DashboardState;

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: mockUser,
    isLoading: false,
    token: "fake-token",
    logout: jest.fn(),
  }),
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
  useToast: () => ({ toast: jest.fn() }),
}));

jest.mock("@/components/dashboard/pie-chart", () => ({
  PieChart: (props: Record<string, unknown>) => (
    <div data-testid="stub-pie-chart" data-props={JSON.stringify(props)} />
  ),
}));

jest.mock("@/components/dashboard/bar-chart", () => ({
  BarChart: (props: Record<string, unknown>) => (
    <div data-testid="stub-bar-chart" data-props={JSON.stringify(props)} />
  ),
}));

jest.mock("@/components/dashboard/line-chart", () => ({
  LineChart: (props: Record<string, unknown>) => (
    <div data-testid="stub-line-chart" data-props={JSON.stringify(props)} />
  ),
}));

jest.mock("@/source/view/hooks/dashboard/useDashboard", () => ({
  useDashboard: () => ({
    state: mockState,
    updateFilter: jest.fn(),
    resetFilters: jest.fn(),
    setMunicipalityTotalInput: jest.fn(),
    saveMunicipalityTotal: jest.fn(),
    setActiveTab: jest.fn(),
    setIsGeneratingPDF: jest.fn(),
    clearError: jest.fn(),
    clearCitiesError: jest.fn(),
    clearSchoolsError: jest.fn(),
    refresh: jest.fn(),
  }),
}));

const fixedStats: DashboardSummary = {
  totalStudents: 12,
  totalReports: 4,
  totalPAEEs: 5,
  totalSchools: 2,
  totalPEIsCompleted: 3,
  totalPAEEsCompleted: 2,
  totalCaseStudies: 6,
  totalCaseStudiesCompleted: 4,
  totalProcessesInProgress: 2,
  totalBiopsychosocialReportsCompleted: 2,
  totalBiopsychosocialReportsInProgress: 1,
  totalBiopsychosocialReportsPendingSignature: 1,
  psychologistFinished: 1,
  psychologistInProgress: 1,
  psychologistSigned: 2,
  psychopedagogueFinished: 1,
  psychopedagogueInProgress: 0,
  psychopedagogueSigned: 2,
  socialWorkerFinished: 1,
  socialWorkerInProgress: 1,
  socialWorkerSigned: 2,
  totalStudentsLastMonth: 3,
  totalReportsLast30Days: 2,
  totalPAEEsLast30Days: 1,
  totalPEIsLast30Days: 2,
  distributionPerGenre: { Feminino: 7, Masculino: 5 },
  typeOfRegistration: {
    AEE: 5,
    Transtornos: 2,
    TranstornosComDeficiencia: 1,
    TranstornosSemDeficiencia: 2,
    Geral: 5,
  },
  typeOfDisability: {
    "Deficiência Intelectual": 2,
    "Deficiência Física": 1,
    Surdez: 0,
    "Baixa Visão": 1,
    "Deficiências Múltiplas": 0,
    "TEA (Transtorno do Espectro Autista)": 1,
  },
  studentsByAge: { "8": 4, "10": 5, "12": 3 },
  numberOfStudentsPerSchool: { "Escola Alfa": 7, "Escola Beta": 5 },
  numberOfStudentsPerCity: { Piripiri: 12 },
  numberOfConfiguredTotalStudentsPerCity: { "Piripiri - PI": 100 },
  numberOfTotalRegistrationsPerMonth: {
    janeiro: 2,
    fevereiro: 1,
    março: 0,
    abril: 3,
    maio: 1,
    junho: 0,
    julho: 2,
    agosto: 1,
    setembro: 0,
    outubro: 1,
    novembro: 1,
    dezembro: 0,
  },
  numberOfAEERegistrationsPerMonth: {
    janeiro: 1,
    fevereiro: 0,
    março: 0,
    abril: 2,
    maio: 0,
    junho: 0,
    julho: 1,
    agosto: 0,
    setembro: 0,
    outubro: 1,
    novembro: 0,
    dezembro: 0,
  },
  numberOfReportsPerMonth: {
    janeiro: 1,
    fevereiro: 1,
    março: 0,
    abril: 1,
    maio: 0,
    junho: 0,
    julho: 1,
    agosto: 0,
    setembro: 0,
    outubro: 0,
    novembro: 0,
    dezembro: 0,
  },
  numberOfProfessionalsPerArea: {
    "Assistente Social": 1,
    "Psicólogo(a)": 2,
    "Psicopedagogo(a)": 1,
  },
  totalConfiguredStudentsAcrossCities: 100,
  selectedCityRegisteredStudents: 12,
  selectedCityConfiguredStudents: 100,
  selectedCityCoveragePercentage: 12,
  reports: [
    {
      id: "rep-1",
      student: {
        id: "stu-1",
        fullName: "Ana Clara",
        sex: "Feminino",
        city: "Piripiri",
        state: "PI",
        address: "Rua A",
        schoolName: "Escola Alfa",
        schoolCity: "Piripiri",
        schoolState: "PI",
        serie: "5º ano",
        dateOfBirth: "2016-01-01",
        nameOfPersonResponsible: "Maria",
        formattedDateOfBirth: "01/01/2016",
        age: 10,
      },
      status: "Completo",
      reportConfirmed: true,
      typeOfDisability: "Baixa Visão",
      socialWorkerReport: null,
      psychologistReport: null,
      psychopedagogueReport: null,
      documentToken: null,
      signedFile: null,
      documentStatus: "Complete",
      signatureBlocked: false,
      socialWorkerSign: true,
      psychologistSign: true,
      psychopedagogueSign: true,
      socialWorkerSignUrl: "",
      psychologistSignUrl: "",
      psychopedagogueSignUrl: "",
      socialWorkerSignedAt: null,
      localSocialWorkerSignedAt: "",
      psychologistSignedAt: null,
      localPsychologistSignedAt: "",
      psychopedagogueSignedAt: null,
      localPsychopedagogueSignedAt: "",
      createdAt: "2025-05-10T10:00:00Z",
      localCreatedAt: "10/05/2025 10:00",
      reportCreatedAt: "2025-05-10T10:00:00Z",
      localReportCreatedAt: "10/05/2025 10:00",
      updatedAt: null,
      localUpdatedAt: "",
      unifiedAt: null,
      localUnifiedAt: "",
    },
  ] as unknown as DashboardSummary["reports"],
};

function createBaseState(overrides: Partial<DashboardState> = {}): DashboardState {
  return {
    activeTab: "overview",
    isLoading: false,
    isSavingMunicipalityTotal: false,
    isGeneratingPDF: false,
    refreshKey: 0,
    municipalityTotalInput: "100",
    filters: {
      sex: undefined,
      state: "PI",
      city: "Piripiri",
      schoolID: undefined,
      minimalAge: undefined,
      maximumAge: undefined,
      registrationType: undefined,
      disability: undefined,
      month: undefined,
      year: undefined,
    },
    cities: [{ id: 1, nome: "Piripiri" }] as unknown as DashboardState["cities"],
    isLoadingCities: false,
    errorCities: null,
    schools: [{ id: "sch-1", name: "Escola Alfa", city: "Piripiri", state: "PI" }] as unknown as DashboardState["schools"],
    isLoadingSchools: false,
    errorSchools: null,
    estatisticas: fixedStats,
    error: null,
    porcentagemStudents: 25,
    ...overrides,
  };
}

import {
  PUBLIC_PDF_HEADER_FIELDS_BASELINE,
  PUBLIC_PDF_SECTIONS_BASELINE,
} from "./pdf-public-baseline.fixture";

describe("Baseline do Dashboard (Público e Admin)", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-01-15T15:00:00.000Z"));
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("renderiza árvore equivalente ao baseline para Plano Público e extrai seções/cabeçalho do PDF", () => {
    mockUser = {
      id: "u-pub",
      userName: "sec",
      fullName: "Secretária Municipal",
      email: "sec@municipio.gov.br",
      roles: ["Secretary"],
      state: "PI",
      city: "Piripiri",
      schoolID: null,
      schoolName: "",
      dateOfBirth: "1990-01-01",
      sex: "Feminino",
      age: 36,
      address: "Rua Central",
      lastLogin: null,
      status: "Active",
      mustChangePassword: false,
      localLastLogin: "",
      formattedDateOfBirth: "01/01/1990",
      planType: "Publico",
      planStatus: "Active",
      quotaDocuments: 0,
      quotaUsed: 0,
    };
    mockState = createBaseState();

    const { container } = render(<DashboardScreen />);
    expect(container.firstChild).toMatchSnapshot("dashboard-publico-tree");

    const pdfExportEl = container.querySelector("#dashboard-pdf-export")!;
    expect(pdfExportEl).not.toBeNull();

    const headerLabels = Array.from(
      pdfExportEl.querySelectorAll(".text-right.text-sm.text-slate-600 > div:not(.font-semibold)")
    ).map((el) => (el.textContent ?? "").split(":")[0].trim());
    expect(headerLabels).toEqual([...PUBLIC_PDF_HEADER_FIELDS_BASELINE]);
    expect(headerLabels).toMatchSnapshot("pdf-publico-header-fields");

    const summaryLabels = Array.from(
      pdfExportEl.querySelectorAll(".grid.grid-cols-2 > div > span:first-child")
    ).map((el) => {
      const text = (el.textContent ?? "").trim();
      return text.startsWith("Comparativo (") ? "Comparativo" : text;
    });
    const sectionTitles = Array.from(pdfExportEl.querySelectorAll("h3")).map((el) =>
      (el.textContent ?? "").trim()
    );
    const recentTitle = Array.from(pdfExportEl.querySelectorAll("h2"))
      .map((el) => (el.textContent ?? "").trim())
      .filter((t) => t === "Relatórios Recentes");

    const extractedSections = [...summaryLabels, ...sectionTitles, ...recentTitle];
    expect(extractedSections).toEqual([...PUBLIC_PDF_SECTIONS_BASELINE]);
    expect(extractedSections).toMatchSnapshot("pdf-publico-sections");
  });

  it("renderiza árvore equivalente ao baseline para Admin", () => {
    mockUser = {
      id: "u-admin",
      userName: "admin",
      fullName: "Administrador Geral",
      email: "admin@singular.com",
      roles: ["Admin"],
      state: "PI",
      city: "Piripiri",
      schoolID: null,
      schoolName: "",
      dateOfBirth: "1985-01-01",
      sex: "Masculino",
      age: 41,
      address: "Rua Admin",
      lastLogin: null,
      status: "Active",
      mustChangePassword: false,
      localLastLogin: "",
      formattedDateOfBirth: "01/01/1985",
      planType: undefined,
      planStatus: undefined,
      quotaDocuments: 0,
      quotaUsed: 0,
    };
    mockState = createBaseState({ activeTab: "analytics" });

    const { container } = render(<DashboardScreen />);
    expect(container.firstChild).toMatchSnapshot("dashboard-admin-tree");
  });
});
