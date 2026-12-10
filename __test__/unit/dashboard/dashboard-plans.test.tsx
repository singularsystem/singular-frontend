import React from "react";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { DashboardScreen } from "@/source/view/screens/dashboard/DashboardScreen";
import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import type { DashboardSummary } from "@/types/estatisticas";
import type { AuthUser } from "@/types/usuario";

let mockUser: AuthUser | null = null;
let mockState: DashboardState;
const mockSetActiveTab = jest.fn();
const mockToast = jest.fn();

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: mockUser,
    isLoading: false,
    token: "fake-token",
    logout: jest.fn(),
  }),
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: (args: unknown) => mockToast(args),
  useToast: () => ({ toast: (args: unknown) => mockToast(args) }),
}));

const mockSecureFetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => ({ data: { items: [], summary: { used: 2, max: 5 } }, total: 0 }),
});

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({
    secureFetch: mockSecureFetch,
  }),
}));

jest.mock("@/components/dashboard/pie-chart", () => ({
  PieChart: (props: { labels?: string[]; data?: number[] }) => (
    <div data-testid="pie-chart" data-labels={JSON.stringify(props.labels ?? [])} />
  ),
}));

jest.mock("@/components/dashboard/bar-chart", () => ({
  BarChart: (props: { labels?: string[]; data?: number[] }) => (
    <div data-testid="bar-chart" data-labels={JSON.stringify(props.labels ?? [])} />
  ),
}));

jest.mock("@/components/dashboard/line-chart", () => ({
  LineChart: (props: { labels?: string[] }) => (
    <div data-testid="line-chart" data-labels={JSON.stringify(props.labels ?? [])} />
  ),
}));

jest.mock("@/source/view/hooks/dashboard/useDashboard", () => ({
  useDashboard: () => ({
    state: mockState,
    isResolved: true,
    updateFilter: jest.fn(),
    resetFilters: jest.fn(),
    setMunicipalityTotalInput: jest.fn(),
    saveMunicipalityTotal: jest.fn(),
    setActiveTab: mockSetActiveTab,
    setIsGeneratingPDF: jest.fn(),
    clearError: jest.fn(),
    clearCitiesError: jest.fn(),
    clearSchoolsError: jest.fn(),
    refresh: jest.fn(),
  }),
}));

function makeUser(planType: AuthUser["planType"], roles: string[]): AuthUser {
  return {
    id: "u-1",
    userName: "user",
    fullName: "Titular Teste",
    email: "user@test.com",
    roles,
    state: "",
    city: "",
    schoolID: null,
    schoolName: "",
    dateOfBirth: "1990-01-01",
    sex: "Feminino",
    age: 36,
    address: "",
    lastLogin: null,
    status: "Active",
    mustChangePassword: false,
    localLastLogin: "",
    formattedDateOfBirth: "01/01/1990",
    planType,
    planStatus: "Active",
    quotaDocuments: planType === "Standard" ? 20 : 0,
    quotaUsed: 4,
  };
}

function makePrivateSummary(overrides: Partial<DashboardSummary> = {}): DashboardSummary {
  return {
    totalStudents: 8,
    totalPAEEs: 3,
    totalPEIsCompleted: 2,
    totalPAEEsCompleted: 2,
    totalCaseStudies: 4,
    totalCaseStudiesCompleted: 3,
    totalProcessesInProgress: 1,
    totalStudentsLastMonth: 2,
    totalPAEEsLast30Days: 1,
    totalPEIsLast30Days: 1,
    distributionPerGenre: { Feminino: 5, Masculino: 3 },
    typeOfRegistration: {
      AEE: 3,
      Transtornos: 1,
      TranstornosComDeficiencia: 1,
      TranstornosSemDeficiencia: 1,
      Geral: 4,
    },
    typeOfDisability: { "Baixa Visão": 2 },
    studentsByAge: { "10": 5, "12": 3 },
    numberOfTotalRegistrationsPerMonth: { janeiro: 2 },
    numberOfAEERegistrationsPerMonth: { janeiro: 1 },
    tenantOwnerName: "Titular Teste",
    ...overrides,
  };
}

function makeState(
  estatisticas: DashboardSummary | null,
  activeTab = "overview",
): DashboardState {
  return {
    activeTab,
    isLoading: false,
    isSavingMunicipalityTotal: false,
    isGeneratingPDF: false,
    refreshKey: 0,
    municipalityTotalInput: "",
    filters: {
      sex: undefined,
      state: undefined,
      city: undefined,
      schoolID: undefined,
      minimalAge: undefined,
      maximumAge: undefined,
      registrationType: undefined,
      disability: undefined,
      month: undefined,
      year: undefined,
    },
    cities: [],
    isLoadingCities: false,
    errorCities: null,
    schools: [],
    isLoadingSchools: false,
    errorSchools: null,
    estatisticas,
    error: null,
    porcentagemStudents: 25,
  };
}

describe("Dashboard por plano (Standard, Golden, Empresa)", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test.each(["Standard", "Golden"] as const)(
    "%s sem escola e sem município oculta cartões geográficos, Relatórios e filtros geográficos, sem toasts de escola",
    (planType) => {
      mockUser = makeUser(planType, ["Teacher", "AutonomousProfessional"]);
      mockState = makeState(makePrivateSummary());

      render(<DashboardScreen />);

      expect(screen.queryByText("Total Alunos Municípios")).toBeNull();
      expect(screen.queryByText("Escolas")).toBeNull();
      expect(screen.queryByText("Relatórios Biopsicossociais")).toBeNull();
      expect(screen.queryByRole("tab", { name: "Relatórios" })).toBeNull();
      expect(screen.queryByLabelText("Estado")).toBeNull();
      expect(screen.queryByLabelText("Município")).toBeNull();
      expect(screen.queryByLabelText("Escola")).toBeNull();
      expect(screen.queryByLabelText("Total de alunos do município")).toBeNull();

      expect(screen.getByText("Total de Alunos")).toBeTruthy();
      expect(screen.getByText("Estudos de Caso")).toBeTruthy();
      expect(screen.getByRole("tab", { name: "Visão Geral" })).toBeTruthy();
      expect(screen.getByRole("tab", { name: "Análise" })).toBeTruthy();
      expect(screen.getByLabelText("Gênero")).toBeTruthy();
      expect(mockToast).not.toHaveBeenCalled();
    },
  );

  test("Standard com estatísticas nulas exibe texto neutro sem pedir cadastro de escola", () => {
    mockUser = makeUser("Standard", ["Teacher"]);
    mockState = makeState(null);

    render(<DashboardScreen />);

    expect(screen.getByText(DASHBOARD_TEXTS.emptyPrivate)).toBeTruthy();
    expect(mockToast).not.toHaveBeenCalled();
  });

  test("Empresa exibe Relatórios por Mês e Distribuição por Profissional sem Assistente Social e sem filtros geográficos", async () => {
    mockUser = makeUser("Empresa", ["SchoolAdmin"]);
    mockState = makeState(
      makePrivateSummary({
        totalReports: 3,
        totalBiopsychosocialReportsCompleted: 1,
        totalBiopsychosocialReportsPendingSignature: 1,
        totalBiopsychosocialReportsInProgress: 1,
        psychologistSigned: 1,
        psychologistFinished: 1,
        psychologistInProgress: 1,
        psychopedagogueSigned: 1,
        psychopedagogueFinished: 0,
        psychopedagogueInProgress: 0,
        numberOfReportsPerMonth: { janeiro: 3 },
        numberOfProfessionalsPerArea: {
          "Psicólogo(a)": 2,
          "Psicopedagogo(a)": 1,
        },
        reports: [],
      }),
      "analytics",
    );

    render(<DashboardScreen />);

    await waitFor(() => {
      expect(screen.getByText("2 de 5 usuários")).toBeTruthy();
    });

    expect(screen.queryByLabelText("Estado")).toBeNull();
    expect(screen.queryByLabelText("Município")).toBeNull();
    expect(screen.queryByLabelText("Escola")).toBeNull();
    expect(screen.queryByText("Distribuição por Município")).toBeNull();
    expect(screen.queryByText("Alunos por Escola")).toBeNull();

    expect(screen.getByText("Relatórios Biopsicossociais")).toBeTruthy();
    expect(screen.getAllByText("Psicólogo(a)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Psicopedagogo(a)").length).toBeGreaterThan(0);
    expect(screen.queryByText("Assistente Social")).toBeNull();

    expect(screen.getByText("Relatórios por Mês")).toBeTruthy();
    expect(screen.getByText("Distribuição por Profissional")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Relatórios" })).toBeTruthy();

    const pieCharts = screen.getAllByTestId("pie-chart");
    const allPieLabels = pieCharts.flatMap((el) =>
      JSON.parse(el.getAttribute("data-labels") ?? "[]"),
    );
    expect(allPieLabels).toContain("Psicólogo(a)");
    expect(allPieLabels).toContain("Psicopedagogo(a)");
    expect(allPieLabels).not.toContain("Assistente Social");
  });

  test("aba salva inexistente no plano Standard faz fallback para Visão Geral sem quebrar", () => {
    mockUser = makeUser("Standard", ["Teacher"]);
    mockState = makeState(makePrivateSummary(), "reports");

    render(<DashboardScreen />);

    const overviewTab = screen.getByRole("tab", { name: "Visão Geral" });
    expect(overviewTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText("NaN")).toBeNull();
  });
});
