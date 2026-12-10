"use client";

import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type {
  DashboardPdfSectionId,
  DashboardVisibility,
} from "@/source/model/entities/dashboard/DashboardVisibility";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import {
  getDashboardPdfHeader,
  getDashboardPdfSections,
} from "@/source/view-model/dashboard/pdf";
import { formatOptionalText } from "@/source/view-model/plan";

export interface DashboardPdfExportViewProps {
  state: DashboardState;
  visibility: DashboardVisibility;
  planType: PlanType | undefined;
  roles: readonly string[] | undefined | null;
  userFullName?: string | null;
  showComparativoMunicipio: boolean;
}

export function DashboardPdfExportView({
  state,
  visibility,
  planType,
  roles,
  userFullName,
  showComparativoMunicipio,
}: DashboardPdfExportViewProps) {
  if (!state.estatisticas) {
    return null;
  }

  const stats = state.estatisticas;
  const schoolLabel = state.filters.schoolID
    ? state.schools?.find((s) => s.id === state.filters.schoolID)?.name ??
      state.filters.schoolID
    : "Todas";

  const headerFields = getDashboardPdfHeader(
    planType,
    roles,
    state.filters,
    stats.tenantOwnerName,
    { schoolLabel, userFullName }
  );

  const pdfSections = getDashboardPdfSections(
    visibility,
    showComparativoMunicipio
  );

  const summaryItems: Array<{ id: string; label: string; value: React.ReactNode }> = pdfSections
    .filter((id): id is keyof typeof DASHBOARD_TEXTS.pdf.summaryTitles =>
      id.startsWith("resumo_")
    )
    .map((id) => {
      switch (id) {
        case "resumo_total_alunos":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_total_alunos,
            value: stats.totalStudents,
          };
        case "resumo_aee":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_aee,
            value: stats.typeOfRegistration?.AEE ?? 0,
          };
        case "resumo_transtornos":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_transtornos,
            value: stats.typeOfRegistration?.Transtornos ?? 0,
          };
        case "resumo_relatorios_bio":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_relatorios_bio,
            value: stats.totalReports ?? 0,
          };
        case "resumo_estudos_caso":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_estudos_caso,
            value: stats.totalCaseStudies,
          };
        case "resumo_escolas":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_escolas,
            value: stats.totalSchools ?? 0,
          };
        case "resumo_total_municipios":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_total_municipios,
            value: stats.totalConfiguredStudentsAcrossCities ?? 0,
          };
        case "resumo_comparativo":
          return {
            id,
            label: `Comparativo (${state.filters.city})`,
            value: (
              <>
                {stats.selectedCityRegisteredStudents ?? 0} /{" "}
                {stats.selectedCityConfiguredStudents ?? 0}
              </>
            ),
          };
        case "resumo_cobertura_municipio":
          return {
            id,
            label: DASHBOARD_TEXTS.pdf.summaryTitles.resumo_cobertura_municipio,
            value: <>{stats.selectedCityCoveragePercentage ?? 0}%</>,
          };
      }
    });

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

  return (
    <div
      id="dashboard-pdf-export"
      className="fixed -left-[10000px] top-0 w-[900px] bg-white text-black p-10"
    >
      <div className="space-y-8">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="text-2xl font-bold text-brand-navy">
                {DASHBOARD_TEXTS.pdf.reportTitle}
              </h1>
              <p className="text-sm text-slate-600">
                Gerado em{" "}
                {new Date().toLocaleDateString("pt-BR")} às{" "}
                {new Date().toLocaleTimeString("pt-BR")}
              </p>
            </div>
            <div className="text-right text-sm text-slate-600">
              <div className="font-semibold text-slate-800">
                Filtros aplicados
              </div>
              {headerFields.map((field) => (
                <div key={field.label}>
                  {`${field.label}:`}{" "}
                  <span className="text-slate-800">
                    {field.label === "Faixa etária" ? (
                      <>
                        {state.filters.minimalAge ?? "-"} a {state.filters.maximumAge ?? "-"}
                      </>
                    ) : (
                      field.rawValue
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-px bg-slate-200" />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-brand-navy">Resumo</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {summaryItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <span>{item.label}</span>
                <span className="font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-brand-navy">
            Distribuições e Totais
          </h2>

          {sections.map((section) => {
            const entries = Object.entries(section.data ?? {}).sort(
              (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
            );
            return (
              <div key={section.title} className="space-y-2">
                <h3 className="text-base font-semibold">{section.title}</h3>
                <div className="overflow-hidden rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-2 text-left font-semibold text-slate-700">
                          Categoria
                        </th>
                        <th className="p-2 text-right font-semibold text-slate-700">
                          Quantidade
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.length > 0 ? (
                        entries.map(([k, v]) => (
                          <tr key={k} className="border-t">
                            <td className="p-2">{k}</td>
                            <td className="p-2 text-right">{v}</td>
                          </tr>
                        ))
                      ) : (
                        <tr className="border-t">
                          <td className="p-3 text-slate-500" colSpan={2}>
                            Sem dados
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        {pdfSections.includes("relatoriosRecentes") && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-brand-navy">
              {DASHBOARD_TEXTS.pdf.sectionTitles.relatoriosRecentes}
            </h2>
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-2 text-left font-semibold text-slate-700">
                      Aluno
                    </th>
                    <th className="p-2 text-left font-semibold text-slate-700">
                      Escola
                    </th>
                    <th className="p-2 text-left font-semibold text-slate-700">
                      Data
                    </th>
                    <th className="p-2 text-left font-semibold text-slate-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.reports != null && stats.reports.length > 0 ? (
                    stats.reports.map((relatorio, index) => (
                      <tr key={index} className="border-t">
                        <td className="p-2">{relatorio.student.fullName}</td>
                        <td className="p-2">
                          {relatorio.student.schoolName
                            ? relatorio.student.schoolName
                            : formatOptionalText(relatorio.student.schoolName)}
                        </td>
                        <td className="p-2">{relatorio.localCreatedAt}</td>
                        <td className="p-2">{relatorio.status}</td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-t">
                      <td className="p-3 text-slate-500" colSpan={4}>
                        Nenhum relatório foi encontrado
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
