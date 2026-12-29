"use client";

import { useDashboard } from "../../hooks/dashboard/useDashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { QuotaIndicator } from "@/source/view/components/plan/QuotaIndicator";
import { ProfileReminderBanner } from "@/source/view/components/dashboard/ProfileReminderBanner";
import { PendingSignaturesBanner } from "@/source/view/components/dashboard/PendingSignaturesBanner";
import { useProfileReminderViewModel } from "@/source/view-model/dashboard/useProfileReminderViewModel";
import { exportDashboardPdf } from "@/source/infrastructure/dashboard/pdf/exportDashboardPdf";
import { DashboardStatsGrid } from "@/source/view/components/dashboard/DashboardStatsGrid";
import { DashboardFiltersPanel } from "@/source/view/components/dashboard/DashboardFiltersPanel";
import { DashboardTabsView } from "@/source/view/components/dashboard/DashboardTabsView";
import { DashboardPdfExportView } from "@/source/view/components/dashboard/DashboardPdfExportView";
import { DashboardUsageBlock } from "@/source/view/components/dashboard/DashboardUsageBlock";
import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import { useDashboardVisibility } from "@/source/view-model/dashboard/useDashboardVisibility";
import { useDashboardMessages } from "@/source/view-model/dashboard/useDashboardMessages";
import {
  getProfessionalChartData,
  normalizeDashboardSummary,
  withDataPresence,
} from "@/source/view-model/dashboard/normalizeDashboardSummary";
import {
  Brain,
  Ear,
  Eye,
  FileDown,
  Layers,
  Puzzle,
  Sparkles,
  ShipWheelIcon as Wheelchair,
  Zap,
} from "lucide-react";
import { useMemo } from "react";

export function DashboardScreen() {
  const {
    state,
    isResolved: hookResolved,
    updateFilter,
    resetFilters,
    setMunicipalityTotalInput,
    saveMunicipalityTotal,
    setActiveTab,
    setIsGeneratingPDF,
    clearError,
    clearCitiesError,
    clearSchoolsError,
  } = useDashboard();
  const { showReminder, dismissReminder } = useProfileReminderViewModel();

  const {
    visibility: baseVisibility,
    isResolved: visResolved,
    planType,
    planStatus,
    roles,
    userFullName,
  } = useDashboardVisibility();

  const isResolved = hookResolved ?? visResolved;

  const normalizedSummary = useMemo(
    () => (state.estatisticas ? normalizeDashboardSummary(state.estatisticas) : null),
    [state.estatisticas]
  );

  const effectiveVisibility = useMemo(
    () => withDataPresence(baseVisibility, state.estatisticas),
    [baseVisibility, state.estatisticas]
  );

  const { showEmptyPrivateNotice, emptyPrivateMessage } = useDashboardMessages(
    effectiveVisibility,
    state,
    { clearError, clearCitiesError, clearSchoolsError }
  );

  const showComparativoMunicipio = Boolean(
    effectiveVisibility.cardComparativoMunicipio &&
      state.filters.city &&
      state.filters.state
  );

  const labelsGenre = useMemo(
    () =>
      normalizedSummary
        ? Object.keys(normalizedSummary.distributionPerGenre)
        : [],
    [normalizedSummary]
  );

  const dataGenre = useMemo(
    () =>
      normalizedSummary
        ? labelsGenre.map(
            (label) => normalizedSummary.distributionPerGenre[label] || 0
          )
        : [],
    [normalizedSummary, labelsGenre]
  );

  const dataRegistration = useMemo(
    () =>
      normalizedSummary
        ? ["AEE", "Transtornos", "Geral"].map(
            (label) => normalizedSummary.typeOfRegistration[label] || 0
          )
        : [],
    [normalizedSummary]
  );

  const dataDisabilities = useMemo(
    () =>
      normalizedSummary
        ? [
            "Deficiência Intelectual",
            "Deficiência Física",
            "Surdez",
            "Baixa Visão",
            "Deficiências Múltiplas",
            "TEA (Transtorno do Espectro Autista)",
          ].map((label) => normalizedSummary.typeOfDisability[label] || 0)
        : [],
    [normalizedSummary]
  );

  const dataAges = useMemo(
    () =>
      normalizedSummary ? Object.values(normalizedSummary.studentsByAge) : [],
    [normalizedSummary]
  );
  const labelsAges = useMemo(
    () =>
      normalizedSummary ? Object.keys(normalizedSummary.studentsByAge) : [],
    [normalizedSummary]
  );

  const dataSchools = useMemo(
    () =>
      normalizedSummary
        ? Object.values(normalizedSummary.numberOfStudentsPerSchool)
        : [],
    [normalizedSummary]
  );
  const labelsSchools = useMemo(
    () =>
      normalizedSummary
        ? Object.keys(normalizedSummary.numberOfStudentsPerSchool)
        : [],
    [normalizedSummary]
  );

  const meses = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];

  const labelsEvolution = meses;

  const evolutionTotal = useMemo<Record<string, number>>(() => {
    return Object.fromEntries(
      labelsEvolution.map((mes) => [
        mes,
        normalizedSummary?.numberOfTotalRegistrationsPerMonth[mes] ?? 0,
      ])
    );
  }, [normalizedSummary]);

  const dataEvolutionTotal = useMemo(
    () => (normalizedSummary ? Object.values(evolutionTotal) : []),
    [normalizedSummary, evolutionTotal]
  );

  const evolutionAEE = useMemo<Record<string, number>>(() => {
    return Object.fromEntries(
      labelsEvolution.map((mes) => [
        mes,
        normalizedSummary?.numberOfAEERegistrationsPerMonth[mes] ?? 0,
      ])
    );
  }, [normalizedSummary]);

  const dataEvolutionAEE = useMemo(
    () => (normalizedSummary ? Object.values(evolutionAEE) : []),
    [normalizedSummary, evolutionAEE]
  );

  const dataCities = useMemo(
    () =>
      normalizedSummary
        ? Object.values(normalizedSummary.numberOfStudentsPerCity)
        : [],
    [normalizedSummary]
  );
  const labelsCities = useMemo(
    () =>
      normalizedSummary
        ? Object.keys(normalizedSummary.numberOfStudentsPerCity)
        : [],
    [normalizedSummary]
  );

  const relatoriosPorMes = useMemo<Record<string, number>>(() => {
    return Object.fromEntries(
      meses.map((mes) => [
        mes,
        normalizedSummary?.numberOfReportsPerMonth[mes] ?? 0,
      ])
    );
  }, [normalizedSummary]);

  const dataRelatoriosPorMes = useMemo(
    () => (normalizedSummary ? Object.values(relatoriosPorMes) : []),
    [normalizedSummary, relatoriosPorMes]
  );

  const professionalChart = useMemo(
    () => getProfessionalChartData(state.estatisticas),
    [state.estatisticas]
  );
  const dataProfissionais = professionalChart.values;
  const labelsProfissionais = professionalChart.labels;

  const getDeficienciaIcon = (tipo: string) => {
    switch (tipo.toLowerCase()) {
      case "visual":
        return <Eye className="h-4 w-4" />;
      case "auditiva":
        return <Ear className="h-4 w-4" />;
      case "intelectual":
        return <Brain className="h-4 w-4" />;
      case "física":
        return <Wheelchair className="h-4 w-4" />;
      case "tdah":
        return <Zap className="h-4 w-4" />;
      case "espectro autista":
        return <Puzzle className="h-4 w-4" />;
      case "superdotação":
        return <Sparkles className="h-4 w-4" />;
      default:
        return <Layers className="h-4 w-4" />;
    }
  };

  const handleSaveMunicipalityTotalClick = async () => {
    console.log("[DashboardScreen] Clicked save total");
    try {
      await saveMunicipalityTotal();
      console.log("[DashboardScreen] Save success");
      toast({
        title: "Quantidade salva",
        description: "O total de alunos do município foi atualizado.",
        variant: "success",
      });
    } catch (error: any) {
      console.error("[DashboardScreen] Save error caught in UI:", error);
      toast({
        title: "Erro ao salvar total do município",
        description: error.message || "Ocorreu um erro ao salvar.",
        variant: "destructive",
      });
    }
  };

  const handleExportDashboardPDF = async () => {
    await exportDashboardPdf({
      state,
      visibility: effectiveVisibility,
      planType,
      roles,
      userFullName,
      showComparativoMunicipio,
      setIsGeneratingPDF,
      toast,
    });
  };

  if (!isResolved) {
    return (
      <div
        data-testid="dashboard-loading-skeleton"
        className="flex-1 space-y-4 p-4 md:p-8 pt-6"
      >
        <div className="h-9 w-48 animate-pulse rounded-md bg-brand-navy/10" />
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl bg-brand-navy/10"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-navy">
            {DASHBOARD_TEXTS.title}
          </h2>
          {!effectiveVisibility.usageBlock && <QuotaIndicator />}
        </div>
        <Button
          variant="outline"
          className="gap-2 shrink-0"
          onClick={handleExportDashboardPDF}
          disabled={state.isLoading || state.isGeneratingPDF}
        >
          <FileDown className="h-4 w-4" />
          {state.isGeneratingPDF ? "Gerando PDF..." : "Exportar PDF"}
        </Button>
      </div>

      {showReminder && <ProfileReminderBanner onDismiss={dismissReminder} />}

      <PendingSignaturesBanner />

      {effectiveVisibility.usageBlock && (
        <DashboardUsageBlock
          visibility={effectiveVisibility}
          planType={planType}
          planStatus={planStatus}
          roles={roles}
        />
      )}

      {showEmptyPrivateNotice ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {emptyPrivateMessage}
          </CardContent>
        </Card>
      ) : (
        <>
          <DashboardStatsGrid
            state={state}
            visibility={effectiveVisibility}
            showComparativoMunicipio={showComparativoMunicipio}
          />

          <DashboardFiltersPanel
            state={state}
            visibility={effectiveVisibility}
            updateFilter={updateFilter}
            resetFilters={resetFilters}
            setMunicipalityTotalInput={setMunicipalityTotalInput}
            onSaveMunicipalityTotal={handleSaveMunicipalityTotalClick}
            getDeficienciaIcon={getDeficienciaIcon}
          />

          <DashboardTabsView
            state={state}
            visibility={effectiveVisibility}
            setActiveTab={setActiveTab}
            labelsGenre={labelsGenre}
            dataGenre={dataGenre}
            dataRegistration={dataRegistration}
            dataDisabilities={dataDisabilities}
            dataAges={dataAges}
            labelsAges={labelsAges}
            dataSchools={dataSchools}
            labelsSchools={labelsSchools}
            dataEvolutionTotal={dataEvolutionTotal}
            dataEvolutionAEE={dataEvolutionAEE}
            labelsEvolution={labelsEvolution}
            dataCities={dataCities}
            labelsCities={labelsCities}
            dataRelatoriosPorMes={dataRelatoriosPorMes}
            meses={meses}
            dataProfissionais={dataProfissionais}
            labelsProfissionais={labelsProfissionais}
          />

          <DashboardPdfExportView
            state={state}
            visibility={effectiveVisibility}
            planType={planType}
            roles={roles}
            userFullName={userFullName}
            showComparativoMunicipio={showComparativoMunicipio}
          />
        </>
      )}
    </div>
  );
}
