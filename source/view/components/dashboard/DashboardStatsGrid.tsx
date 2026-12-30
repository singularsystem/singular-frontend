"use client";

import StatsCard from "@/components/dashboard/card";
import type { DashboardVisibility } from "@/source/model/entities/dashboard/DashboardVisibility";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import { getCardsLayout } from "@/source/view-model/dashboard/getCardsLayout";
import { getBioReportItems } from "@/source/view-model/dashboard/normalizeDashboardSummary";
import {
  BookOpen,
  Brain,
  Building2,
  Map,
  School,
  User,
  Users,
  ShipWheelIcon as Wheelchair,
} from "lucide-react";
import type { ReactNode } from "react";

export interface DashboardStatsGridProps {
  state: DashboardState;
  visibility: DashboardVisibility;
  showComparativoMunicipio: boolean;
}

interface CardSpec {
  key: string;
  render: (className?: string) => ReactNode;
}

const BIO_AREA_STYLES = {
  psychologist: {
    cardClass:
      "bg-white rounded-xl p-5 border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-300",
    iconWrapClass:
      "w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center",
    Icon: User,
  },
  psychopedagogue: {
    cardClass:
      "bg-white rounded-xl p-5 border border-slate-100 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-300",
    iconWrapClass:
      "w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center",
    Icon: BookOpen,
  },
  socialWorker: {
    cardClass:
      "bg-white rounded-xl p-5 border border-slate-100 shadow-sm hover:border-teal-200 hover:shadow-md transition-all duration-300",
    iconWrapClass:
      "w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center",
    Icon: Users,
  },
} as const;

export function DashboardStatsGrid({
  state,
  visibility,
  showComparativoMunicipio,
}: DashboardStatsGridProps) {
  const comparativoVisible =
    visibility.cardComparativoMunicipio && showComparativoMunicipio;

  const cards: CardSpec[] = [];

  if (visibility.cardTotalAlunosMunicipios) {
    cards.push({
      key: "total_alunos_municipios",
      render: (className) => (
        <StatsCard
          key="total_alunos_municipios"
          title="Total de Alunos do Município"
          value={
            state.estatisticas?.totalConfiguredStudentsAcrossCities?.toString() ??
            "0"
          }
          change={
            state.estatisticas?.totalConfiguredStudentsAcrossCities
              ? `${Math.round(
                  ((state.estatisticas?.totalStudents ?? 0) /
                    state.estatisticas.totalConfiguredStudentsAcrossCities) *
                    100
                )}%`
              : "0%"
          }
          changeText="alunos cadastrados em relação ao total previsto"
          icon={Building2}
          className={className}
        />
      ),
    });
  }

  cards.push({
    key: "total_alunos",
    render: (className) => (
      <StatsCard
        key="total_alunos"
        title="Total de Alunos"
        value={state.estatisticas?.totalStudents.toString() ?? "0"}
        change={`${state.porcentagemStudents.toString()}%`}
        changeText="em relação ao mês anterior"
        icon={Users}
        className={className}
      />
    ),
  });

  if (comparativoVisible) {
    cards.push({
      key: "comparativo_municipio_filtrado",
      render: (className) => (
        <StatsCard
          key="comparativo_municipio_filtrado"
          title={`Comparativo: ${state.filters.city}`}
          value={`${state.estatisticas?.selectedCityRegisteredStudents ?? 0} / ${
            state.estatisticas?.selectedCityConfiguredStudents ?? 0
          }`}
          change={`${state.estatisticas?.selectedCityCoveragePercentage ?? 0}%`}
          changeText="cadastrados em relação ao total do município"
          icon={Map}
          className={className}
        />
      ),
    });
  }

  cards.push({
    key: "estudos_de_caso",
    render: (className) => (
      <StatsCard
        key="estudos_de_caso"
        title="Estudos de Caso"
        value={state.estatisticas?.totalCaseStudies.toString() ?? "0"}
        changeText={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-100">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span>
                {state.estatisticas?.totalCaseStudiesCompleted?.toString() ??
                  "0"}{" "}
                concluídos
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 border border-amber-100">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
              <span>
                {state.estatisticas
                  ? Math.max(
                      0,
                      state.estatisticas.totalCaseStudies -
                        state.estatisticas.totalCaseStudiesCompleted
                    ).toString()
                  : "0"}{" "}
                em andamento
              </span>
            </div>
          </div>
        }
        icon={BookOpen}
        className={className}
      />
    ),
  });

  if (visibility.cardEscolas) {
    cards.push({
      key: "escolas",
      render: (className) => (
        <StatsCard
          key="escolas"
          title="Escolas"
          value={state.estatisticas?.totalSchools?.toString() ?? "0"}
          change={state.estatisticas?.totalSchools?.toString() ?? "0"}
          changeText="em Atendimento Especializado (AEE)"
          icon={School}
          className={className}
        />
      ),
    });
  }

  cards.push(
    {
      key: "paees_concluidos",
      render: (className) => (
        <StatsCard
          key="paees_concluidos"
          title="Planos de AEE Concluídos"
          value={state.estatisticas?.totalPAEEsCompleted.toString() ?? "0"}
          change={Math.round(
            state.estatisticas?.totalPAEEsLast30Days ?? 0
          ).toString()}
          changeText="nos últimos 30 dias"
          icon={Map}
          className={className}
        />
      ),
    },
    {
      key: "peis_concluidos",
      render: (className) => (
        <StatsCard
          key="peis_concluidos"
          title="PEIs Concluídos"
          value={state.estatisticas?.totalPEIsCompleted.toString() ?? "0"}
          change={state.estatisticas?.totalPEIsLast30Days?.toString() ?? "0"}
          changeText="nos últimos 30 dias"
          icon={BookOpen}
          className={className}
        />
      ),
    },
    {
      key: "total_alunos_aee",
      render: (className) => (
        <StatsCard
          key="total_alunos_aee"
          title="Alunos em Atendimento Especializado (AEE)"
          value={state.estatisticas?.typeOfRegistration?.AEE?.toString() ?? "0"}
          change={`${
            state.estatisticas && state.estatisticas.totalStudents > 0
              ? Math.round(
                  ((state.estatisticas.typeOfRegistration?.AEE ?? 0) /
                    state.estatisticas.totalStudents) *
                    100
                )
              : 0
          }%`}
          changeText="do total de alunos"
          icon={Wheelchair}
          className={className}
        />
      ),
    },
    {
      key: "total_alunos_transtornos_com",
      render: (className) => (
        <StatsCard
          key="total_alunos_transtornos_com"
          title="Transtornos (com deficiência)"
          value={
            state.estatisticas?.typeOfRegistration?.TranstornosComDeficiencia?.toString() ??
            "0"
          }
          change={`${
            state.estatisticas && state.estatisticas.totalStudents > 0
              ? Math.round(
                  ((state.estatisticas.typeOfRegistration
                    ?.TranstornosComDeficiencia ?? 0) /
                    state.estatisticas.totalStudents) *
                    100
                )
              : 0
          }%`}
          changeText="já contabilizados em Atendimento Especializado (AEE)"
          icon={Brain}
          className={className}
        />
      ),
    },
    {
      key: "total_alunos_transtornos_sem",
      render: (className) => (
        <StatsCard
          key="total_alunos_transtornos_sem"
          title="Transtornos (sem deficiência)"
          value={
            state.estatisticas?.typeOfRegistration?.TranstornosSemDeficiencia?.toString() ??
            "0"
          }
          change={`${
            state.estatisticas && state.estatisticas.totalStudents > 0
              ? Math.round(
                  ((state.estatisticas.typeOfRegistration
                    ?.TranstornosSemDeficiencia ?? 0) /
                    state.estatisticas.totalStudents) *
                    100
                )
              : 0
          }%`}
          changeText="do total de alunos"
          icon={Brain}
          className={className}
        />
      ),
    }
  );

  const baselineSet =
    visibility.cardTotalAlunosMunicipios &&
    visibility.cardEscolas &&
    visibility.cardRelatoriosBio;

  const layout = getCardsLayout({
    visibleCount: cards.length,
    baselineSet,
    comparativo: comparativoVisible,
  });

  const bioItems = getBioReportItems(state.estatisticas);

  return (
    <div className={layout.gridClass}>
      {cards.map((card, index) =>
        card.render(
          index === cards.length - 1 ? layout.lastCardSpanClass : undefined
        )
      )}

      {visibility.cardRelatoriosBio && (
        <div className={layout.wideClass}>
          <div className="absolute -top-10 -right-10 p-8 opacity-[0.03] pointer-events-none transform group-hover:scale-110 transition-transform duration-500">
            <Brain className="w-64 h-64" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between border-b border-gray-100 pb-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-r from-brand-navy-light to-brand-orange rounded-xl flex items-center justify-center shadow-lg">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-brand-navy">
                    Relatórios Biopsicossociais
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Acompanhamento detalhado dos atendimentos multidisciplinares
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 md:gap-6 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-inner w-full md:w-auto justify-center md:justify-end">
              <div className="text-center px-4">
                <p className="text-3xl font-bold text-brand-navy">
                  {state.estatisticas?.totalReports?.toString() ?? "0"}
                </p>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-1">
                  Total
                </p>
              </div>
              <div className="w-px bg-slate-200 hidden sm:block"></div>
              <div className="text-center px-4">
                <p className="text-3xl font-bold text-emerald-600">
                  {state.estatisticas?.totalBiopsychosocialReportsCompleted?.toString() ??
                    "0"}
                </p>
                <p className="text-[11px] font-bold text-emerald-600/70 uppercase tracking-wider mt-1">
                  Concluídos
                </p>
              </div>
              <div className="w-px bg-slate-200 hidden sm:block"></div>
              <div className="text-center px-4">
                <p className="text-3xl font-bold text-blue-600">
                  {state.estatisticas?.totalBiopsychosocialReportsPendingSignature?.toString() ??
                    "0"}
                </p>
                <p className="text-[11px] font-bold text-blue-600/70 uppercase tracking-wider mt-1">
                  Pendente de Assinatura
                </p>
              </div>
              <div className="w-px bg-slate-200 hidden sm:block"></div>
              <div className="text-center px-4">
                <p className="text-3xl font-bold text-amber-500">
                  {state.estatisticas?.totalBiopsychosocialReportsInProgress?.toString() ??
                    "0"}
                </p>
                <p className="text-[11px] font-bold text-amber-600/70 uppercase tracking-wider mt-1">
                  Em Andamento
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {bioItems.map((item) => {
              const style = BIO_AREA_STYLES[item.id];
              const Icon = style.Icon;
              return (
                <div key={item.id} className={style.cardClass}>
                  <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-50">
                    <div className={style.iconWrapClass}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-brand-navy text-lg">
                      {item.label}
                    </h4>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-emerald-50/80 rounded-lg border border-emerald-100/50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
                        <span className="text-sm font-medium text-emerald-900">
                          Assinados
                        </span>
                      </div>
                      <span className="font-bold text-emerald-700 text-lg">
                        {item.signed.toString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50/80 rounded-lg border border-blue-100/50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>
                        <span className="text-sm font-medium text-blue-900">
                          Aguardando Assinatura
                        </span>
                      </div>
                      <span className="font-bold text-blue-700 text-lg">
                        {item.finished.toString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-amber-50/80 rounded-lg border border-amber-100/50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></div>
                        <span className="text-sm font-medium text-amber-900">
                          Em Andamento
                        </span>
                      </div>
                      <span className="font-bold text-amber-700 text-lg">
                        {item.inProgress.toString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
