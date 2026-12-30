import React from "react";
import { render, cleanup } from "@testing-library/react";
import { DashboardPdfExportView } from "@/source/view/components/dashboard/DashboardPdfExportView";
import { exportDashboardPdf } from "@/source/infrastructure/dashboard/pdf/exportDashboardPdf";
import { getDashboardVisibility } from "@/source/view-model/dashboard/getDashboardVisibility";
import { withDataPresence } from "@/source/view-model/dashboard/normalizeDashboardSummary";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import { createCompleteDashboardSummary } from "../helpers/planGenerators";

const capturedHtmlPages: string[] = [];

jest.mock("html2canvas", () => ({
  __esModule: true,
  default: jest.fn(async (el: HTMLElement) => {
    capturedHtmlPages.push(el.innerHTML);
    return {
      toDataURL: () => "data:image/jpeg;base64,fake",
    };
  }),
}));

jest.mock("jspdf", () => ({
  __esModule: true,
  jsPDF: jest.fn().mockImplementation(() => ({
    internal: {
      pageSize: {
        getWidth: () => 210,
        getHeight: () => 297,
      },
    },
    getImageProperties: () => ({ width: 794, height: 1000 }),
    addPage: jest.fn(),
    addImage: jest.fn(),
    save: jest.fn(),
  })),
}));

function makeState(withGeoFilters = false): DashboardState {
  return {
    activeTab: "overview",
    isLoading: false,
    isSavingMunicipalityTotal: false,
    isGeneratingPDF: false,
    refreshKey: 0,
    municipalityTotalInput: "",
    filters: {
      sex: "Feminino",
      state: withGeoFilters ? "PI" : undefined,
      city: withGeoFilters ? "Piripiri" : undefined,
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
    estatisticas: {
      ...createCompleteDashboardSummary(),
      tenantOwnerName: "Titular Escola Teste",
    },
    error: null,
    porcentagemStudents: 20,
  };
}

describe("Exportação de PDF coerente com o plano", () => {
  beforeEach(() => {
    capturedHtmlPages.length = 0;
    global.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    }) as typeof requestAnimationFrame;
  });

  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test.each(["Standard", "Golden"] as const)(
    "%s omite seções geográficas e de relatórios e mostra Titular no cabeçalho",
    async (planType) => {
      const state = makeState(false);
      const vis = withDataPresence(getDashboardVisibility(planType, ["Teacher"]), state.estatisticas);

      const { container } = render(
        <DashboardPdfExportView
          state={state}
          visibility={vis}
          planType={planType}
          roles={["Teacher"]}
          userFullName="Titular Fallback"
          showComparativoMunicipio={false}
        />,
      );

      const domText = container.textContent ?? "";
      expect(domText).toContain("Responsável: Titular Escola Teste");
      expect(domText).not.toContain("Estado:");
      expect(domText).not.toContain("Município:");
      expect(domText).not.toContain("Escola:");
      expect(domText).not.toContain("Relatórios biopsicossociais");
      expect(domText).not.toContain("Relatórios por mês");
      expect(domText).not.toContain("Profissionais por área");
      expect(domText).not.toContain("Relatórios Recentes");
      expect(domText).not.toContain("Alunos por município");
      expect(domText).not.toContain("Alunos por escola");

      await exportDashboardPdf({
        state,
        visibility: vis,
        planType,
        roles: ["Teacher"],
        userFullName: "Titular Fallback",
        showComparativoMunicipio: false,
        setIsGeneratingPDF: jest.fn(),
        toast: jest.fn(),
      });

      const allHtml = capturedHtmlPages.join("\n");
      expect(allHtml).toContain("Responsável:");
      expect(allHtml).toContain("Titular Escola Teste");
      expect(allHtml).not.toContain("Relatórios por mês");
      expect(allHtml).not.toContain("Alunos por município");
      expect(allHtml).not.toContain("Relatórios Recentes");
    },
  );

  test("Empresa inclui Relatórios e mostra Escola no cabeçalho sem seções geográficas", async () => {
    const state = makeState(false);
    const vis = withDataPresence(getDashboardVisibility("Empresa", ["SchoolAdmin"]), state.estatisticas);

    const { container } = render(
      <DashboardPdfExportView
        state={state}
        visibility={vis}
        planType="Empresa"
        roles={["SchoolAdmin"]}
        userFullName="School Admin"
        showComparativoMunicipio={false}
      />,
    );

    const domText = container.textContent ?? "";
    expect(domText).toContain("Escola: Titular Escola Teste");
    expect(domText).not.toContain("Estado:");
    expect(domText).not.toContain("Município:");
    expect(domText).toContain("Relatórios por mês");
    expect(domText).toContain("Profissionais por área");
    expect(domText).toContain("Relatórios Recentes");
    expect(domText).not.toContain("Alunos por município");
    expect(domText).not.toContain("Alunos por escola");
  });

  test("Público e Admin mantêm cabeçalho geográfico e todas as seções", () => {
    const state = makeState(true);
    for (const [plan, roles] of [
      ["Publico", ["Secretary"]],
      [undefined, ["Admin"]],
    ] as const) {
      const vis = withDataPresence(getDashboardVisibility(plan, roles), state.estatisticas);
      const { container } = render(
        <DashboardPdfExportView
          state={state}
          visibility={vis}
          planType={plan}
          roles={roles}
          showComparativoMunicipio={true}
        />,
      );

      const domText = container.textContent ?? "";
      expect(domText).toContain("Estado: PI");
      expect(domText).toContain("Município: Piripiri");
      expect(domText).toContain("Escola: Todas");
      expect(domText).toContain("Alunos por município");
      expect(domText).toContain("Alunos por escola");
      expect(domText).toContain("Relatórios por mês");
      expect(domText).toContain("Profissionais por área");
      expect(domText).toContain("Relatórios Recentes");
      cleanup();
    }
  });
});
