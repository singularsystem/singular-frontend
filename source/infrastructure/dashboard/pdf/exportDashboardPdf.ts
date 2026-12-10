import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type {
  DashboardPdfSectionId,
  DashboardVisibility,
} from "@/source/model/entities/dashboard/DashboardVisibility";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import {
  escapeHtml,
  getDashboardPdfHeader,
  getDashboardPdfSections,
} from "@/source/view-model/dashboard/pdf";
import { formatOptionalText } from "@/source/view-model/plan";

interface ToastInput {
  title: string;
  description?: string;
  variant?: "default" | "destructive" | "success" | "info";
}

export interface ExportDashboardPdfParams {
  state: DashboardState;
  visibility: DashboardVisibility;
  planType: PlanType | undefined;
  roles: readonly string[] | undefined | null;
  userFullName?: string | null;
  showComparativoMunicipio: boolean;
  setIsGeneratingPDF: (val: boolean) => void;
  toast: (opts: ToastInput) => void;
}

export async function exportDashboardPdf({
  state,
  visibility,
  planType,
  roles,
  userFullName,
  showComparativoMunicipio,
  setIsGeneratingPDF,
  toast,
}: ExportDashboardPdfParams): Promise<void> {
  if (!state.estatisticas) {
    toast({
      title: "Nenhum dado para exportar",
      description: "Aguarde o carregamento das estatísticas do dashboard.",
      variant: "info",
    });
    return;
  }

  try {
    setIsGeneratingPDF(true);
    const [{ default: html2canvas }, jsPdfMod] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    const jsPDF: any = (jsPdfMod as any).jsPDF ?? (jsPdfMod as any).default;
    const date = new Date();
    const filename = `Dashboard-${date
      .toLocaleDateString("pt-BR")
      .replaceAll("/", "-")}.pdf`;

    const pdf = new jsPDF({
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginMm = 10;
    const contentWidthMm = pageWidth - marginMm * 2;

    const chunk = <T,>(arr: T[], size: number) => {
      const out: T[][] = [];
      for (let i = 0; i < arr.length; i += size)
        out.push(arr.slice(i, i + size));
      return out;
    };

    const formatDateTime = () =>
      `${date.toLocaleDateString(
        "pt-BR"
      )} às ${date.toLocaleTimeString("pt-BR")}`;

    const schoolLabel =
      state.filters.schoolID != null && state.filters.schoolID !== ""
        ? state.schools?.find((s) => s.id === state.filters.schoolID)?.name ??
          state.filters.schoolID
        : "Todas";

    const headerFields = getDashboardPdfHeader(
      planType,
      roles,
      state.filters,
      state.estatisticas.tenantOwnerName,
      { schoolLabel, userFullName }
    );

    const headerHtml = headerFields
      .map(
        (f) =>
          `<div>${escapeHtml(f.label)}: <span style="color:#0f172a;">${f.value}</span></div>`
      )
      .join("");

    const renderPage = (title: string, bodyHtml: string) => {
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "0";
      container.style.top = "0";
      container.style.zIndex = "2147483647";
      container.style.width = "794px";
      container.style.background = "#ffffff";
      container.style.color = "#111827";
      container.style.padding = "24px";
      container.style.fontFamily = "Arial, sans-serif";
      container.style.boxSizing = "border-box";

      container.innerHTML = `
          <div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start;">
            <div>
              <div style="font-size:18px; font-weight:700; color:hsl(var(--brand-navy));">${escapeHtml(
                title
              )}</div>
              <div style="margin-top:4px; font-size:12px; color:#64748b;">Gerado em ${escapeHtml(
                formatDateTime()
              )}</div>
            </div>
            <div style="font-size:11px; color:#64748b; text-align:right; line-height:1.4;">
              <div style="font-weight:700; color:#334155;">Filtros</div>
              ${headerHtml}
            </div>
          </div>
          <div style="height:1px; background:#e2e8f0; margin:14px 0;"></div>
          ${bodyHtml}
        `;

      document.body.appendChild(container);
      return container;
    };

    const renderKeyValueGrid = (rows: Array<[string, string]>) => `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:12px;">
          ${rows
            .map(
              ([k, v]) => `
                <div style="border:1px solid #e5e7eb; border-radius:8px; padding:10px; display:flex; justify-content:space-between; gap:10px;">
                  <div style="color:#334155;">${escapeHtml(k)}</div>
                  <div style="font-weight:700; color:#0f172a;">${escapeHtml(
                    v
                  )}</div>
                </div>
              `
            )
            .join("")}
        </div>
      `;

    const renderTable = (headers: string[], rows: string[][]) => `
        <table style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr>
              ${headers
                .map(
                  (h, i) => `
                    <th style="border:1px solid #e5e7eb; background:#f8fafc; padding:7px; text-align:${
                      i === headers.length - 1 ? "right" : "left"
                    }; font-weight:700; color:#334155;">${escapeHtml(h)}</th>
                  `
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${
              rows.length > 0
                ? rows
                    .map(
                      (r) => `
                        <tr>
                          ${r
                            .map(
                              (cell, i) => `
                                <td style="border:1px solid #e5e7eb; padding:7px; text-align:${
                                  i === r.length - 1 ? "right" : "left"
                                }; color:#0f172a;">${escapeHtml(cell)}</td>
                              `
                            )
                            .join("")}
                        </tr>
                      `
                    )
                    .join("")
                : `
                  <tr>
                    <td style="border:1px solid #e5e7eb; padding:10px; color:#64748b;" colspan="${headers.length}">Sem dados</td>
                  </tr>
                `
            }
          </tbody>
        </table>
      `;

    const addPageFromHtml = async (
      title: string,
      bodyHtml: string,
      pageIndex: number
    ) => {
      const el = renderPage(title, bodyHtml);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
      });
      el.remove();

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const imgProps = pdf.getImageProperties(imgData);
      const imgHeightMm = (contentWidthMm * imgProps.height) / imgProps.width;
      const renderHeightMm = Math.min(pageHeight - marginMm * 2, imgHeightMm);

      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(
        imgData,
        "JPEG",
        marginMm,
        marginMm,
        contentWidthMm,
        renderHeightMm
      );
    };

    const pdfSections = getDashboardPdfSections(
      visibility,
      showComparativoMunicipio
    );
    const stats = state.estatisticas;

    const summaryValueMap: Record<
      keyof typeof DASHBOARD_TEXTS.pdf.summaryTitles,
      [string, string]
    > = {
      resumo_total_alunos: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_total_alunos,
        String(stats.totalStudents ?? 0),
      ],
      resumo_aee: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_aee,
        String(stats.typeOfRegistration?.AEE ?? 0),
      ],
      resumo_transtornos: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_transtornos,
        String(stats.typeOfRegistration?.Transtornos ?? 0),
      ],
      resumo_relatorios_bio: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_relatorios_bio,
        String(stats.totalReports ?? 0),
      ],
      resumo_estudos_caso: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_estudos_caso,
        String(stats.totalCaseStudies ?? 0),
      ],
      resumo_escolas: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_escolas,
        String(stats.totalSchools ?? 0),
      ],
      resumo_total_municipios: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_total_municipios,
        String(stats.totalConfiguredStudentsAcrossCities ?? 0),
      ],
      resumo_comparativo: [
        `Comparativo (${state.filters.city})`,
        `${stats.selectedCityRegisteredStudents ?? 0} / ${
          stats.selectedCityConfiguredStudents ?? 0
        }`,
      ],
      resumo_cobertura_municipio: [
        DASHBOARD_TEXTS.pdf.summaryTitles.resumo_cobertura_municipio,
        `${stats.selectedCityCoveragePercentage ?? 0}%`,
      ],
    };

    const summaryRows: Array<[string, string]> = pdfSections
      .filter((id): id is keyof typeof DASHBOARD_TEXTS.pdf.summaryTitles =>
        id.startsWith("resumo_")
      )
      .map((id) => summaryValueMap[id]);

    let pageIndex = 0;
    await addPageFromHtml(
      DASHBOARD_TEXTS.pdf.reportTitle,
      `<div style="font-size:14px; font-weight:700; color:hsl(var(--brand-navy)); margin-bottom:10px;">Resumo</div>${renderKeyValueGrid(
        summaryRows
      )}`,
      pageIndex++
    );

    const distributionDataMap: Partial<
      Record<DashboardPdfSectionId, { title: string; data: Record<string, number> | undefined }>
    > = {
      genero: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.genero,
        data: stats.distributionPerGenre,
      },
      matricula: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.matricula,
        data: stats.typeOfRegistration,
      },
      deficiencia: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.deficiencia,
        data: stats.typeOfDisability,
      },
      idade: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.idade,
        data: stats.studentsByAge,
      },
      porEscola: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.porEscola,
        data: stats.numberOfStudentsPerSchool,
      },
      porMunicipio: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.porMunicipio,
        data: stats.numberOfStudentsPerCity,
      },
      totalConfiguradoPorMunicipio: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.totalConfiguradoPorMunicipio,
        data: stats.numberOfConfiguredTotalStudentsPerCity,
      },
      cadastrosTotaisPorMes: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.cadastrosTotaisPorMes,
        data: stats.numberOfTotalRegistrationsPerMonth,
      },
      cadastrosAeePorMes: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.cadastrosAeePorMes,
        data: stats.numberOfAEERegistrationsPerMonth,
      },
      relatoriosPorMes: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.relatoriosPorMes,
        data: stats.numberOfReportsPerMonth,
      },
      profissionais: {
        title: DASHBOARD_TEXTS.pdf.sectionTitles.profissionais,
        data: stats.numberOfProfessionalsPerArea,
      },
    };

    const sections = pdfSections
      .map((id) => distributionDataMap[id])
      .filter((s): s is { title: string; data: Record<string, number> | undefined } =>
        Boolean(s)
      );

    for (const section of sections) {
      const entries = Object.entries(section.data ?? {}).sort(
        (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
      );
      const parts = chunk(entries, 32);
      if (parts.length === 0) {
        await addPageFromHtml(
          DASHBOARD_TEXTS.pdf.reportTitle,
          `<div style="font-size:14px; font-weight:700; color:hsl(var(--brand-navy)); margin-bottom:10px;">${escapeHtml(
            section.title
          )}</div>${renderTable(["Categoria", "Quantidade"], [])}`,
          pageIndex++
        );
        continue;
      }

      for (let i = 0; i < parts.length; i++) {
        const partTitle =
          parts.length > 1
            ? `${section.title} (parte ${i + 1}/${parts.length})`
            : section.title;
        await addPageFromHtml(
          DASHBOARD_TEXTS.pdf.reportTitle,
          `<div style="font-size:14px; font-weight:700; color:hsl(var(--brand-navy)); margin-bottom:10px;">${escapeHtml(
            partTitle
          )}</div>${renderTable(
            ["Categoria", "Quantidade"],
            parts[i].map(([k, v]) => [k, String(v ?? 0)])
          )}`,
          pageIndex++
        );
      }
    }

    if (pdfSections.includes("relatoriosRecentes")) {
      const recentReports = (stats.reports ?? []).map((r) => [
        r.student.fullName ?? "-",
        formatOptionalText(r.student.schoolName),
        r.localCreatedAt ?? "-",
        r.status ?? "-",
      ]);
      const reportParts = chunk(recentReports, 22);
      if (reportParts.length === 0) {
        await addPageFromHtml(
          DASHBOARD_TEXTS.pdf.reportTitle,
          `<div style="font-size:14px; font-weight:700; color:hsl(var(--brand-navy)); margin-bottom:10px;">${escapeHtml(
            DASHBOARD_TEXTS.pdf.sectionTitles.relatoriosRecentes
          )}</div>${renderTable(["Aluno", "Escola", "Data", "Status"], [])}`,
          pageIndex++
        );
      } else {
        for (let i = 0; i < reportParts.length; i++) {
          const partTitle =
            reportParts.length > 1
              ? `${DASHBOARD_TEXTS.pdf.sectionTitles.relatoriosRecentes} (parte ${
                  i + 1
                }/${reportParts.length})`
              : DASHBOARD_TEXTS.pdf.sectionTitles.relatoriosRecentes;
          await addPageFromHtml(
            DASHBOARD_TEXTS.pdf.reportTitle,
            `<div style="font-size:14px; font-weight:700; color:hsl(var(--brand-navy)); margin-bottom:10px;">${escapeHtml(
              partTitle
            )}</div>${renderTable(
              ["Aluno", "Escola", "Data", "Status"],
              reportParts[i]
            )}`,
            pageIndex++
          );
        }
      }
    }

    pdf.save(filename);

    toast({
      title: "PDF gerado com sucesso",
      description: "O arquivo foi gerado e está sendo baixado.",
      variant: "success",
    });
  } catch (error) {
    toast({
      title: "Erro ao gerar PDF",
      description:
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao exportar.",
      variant: "destructive",
    });
  } finally {
    setIsGeneratingPDF(false);
  }
}
