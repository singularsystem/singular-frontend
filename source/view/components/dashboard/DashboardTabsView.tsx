"use client";

import { BarChart } from "@/components/dashboard/bar-chart";
import { LineChart } from "@/components/dashboard/line-chart";
import { PieChart } from "@/components/dashboard/pie-chart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  DashboardSectionId,
  DashboardVisibility,
} from "@/source/model/entities/dashboard/DashboardVisibility";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import {
  getDashboardTabs,
  resolveActiveTab,
} from "@/source/view-model/dashboard/getDashboardTabs";

export interface DashboardTabsViewProps {
  state: DashboardState;
  visibility: DashboardVisibility;
  setActiveTab: (tab: string) => void;
  labelsGenre: string[];
  dataGenre: number[];
  dataRegistration: number[];
  dataDisabilities: number[];
  dataAges: number[];
  labelsAges: string[];
  dataSchools: number[];
  labelsSchools: string[];
  dataEvolutionTotal: number[];
  dataEvolutionAEE: number[];
  labelsEvolution: string[];
  dataCities: number[];
  labelsCities: string[];
  dataRelatoriosPorMes: number[];
  meses: string[];
  dataProfissionais: number[];
  labelsProfissionais: string[];
}

export function DashboardTabsView({
  state,
  visibility,
  setActiveTab,
  labelsGenre,
  dataGenre,
  dataRegistration,
  dataDisabilities,
  dataAges,
  labelsAges,
  dataSchools,
  labelsSchools,
  dataEvolutionTotal,
  dataEvolutionAEE,
  labelsEvolution,
  dataCities,
  labelsCities,
  dataRelatoriosPorMes,
  meses,
  dataProfissionais,
  labelsProfissionais,
}: DashboardTabsViewProps) {
  const tabs = getDashboardTabs(visibility);
  const activeTab = resolveActiveTab(state.activeTab, tabs);

  const renderSection = (sectionId: DashboardSectionId, cardClassName: string) => {
    switch (sectionId) {
      case "genero":
        return (
          <Card key="genero" className={cardClassName}>
            <CardHeader>
              <CardTitle>Distribuição por Gênero</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <PieChart
                data={dataGenre}
                labels={labelsGenre}
                colors={["#ec4899", "#2563eb"]}
              />
            </CardContent>
          </Card>
        );
      case "matricula":
        return (
          <Card key="matricula" className={cardClassName}>
            <CardHeader>
              <CardTitle>Distribuição por Tipo de Matrícula</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <PieChart
                data={dataRegistration}
                labels={[
                  "Atendimento Especializado (AEE)",
                  "Transtornos",
                  "Ensino Regular",
                ]}
                colors={["#f59e0b", "#3b82f6", "#10b981"]}
              />
            </CardContent>
          </Card>
        );
      case "deficiencia":
        return (
          <Card key="deficiencia" className={cardClassName}>
            <CardHeader>
              <CardTitle>Distribuição por Deficiência</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <PieChart
                data={dataDisabilities}
                labels={[
                  "Deficiência Intelectual",
                  "Deficiência Física",
                  "Surdez",
                  "Baixa Visão",
                  "Deficiências Múltiplas",
                  "TEA (Transtorno do Espectro Autista)",
                ]}
                colors={[
                  "#3b82f6",
                  "#ef4444",
                  "#f59e0b",
                  "#10b981",
                  "#8b5cf6",
                  "#ec4899",
                  "#facc15",
                  "#22d3ee",
                ]}
              />
            </CardContent>
          </Card>
        );
      case "idade":
        return (
          <Card key="idade" className={cardClassName}>
            <CardHeader>
              <CardTitle>Alunos por Idade</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <BarChart
                data={dataAges}
                labels={labelsAges}
                legend="Quantidade de Alunos"
              />
            </CardContent>
          </Card>
        );
      case "porEscola":
        return (
          <Card key="porEscola" className={cardClassName}>
            <CardHeader>
              <CardTitle>Alunos por Escola</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <BarChart
                data={dataSchools}
                labels={labelsSchools}
                legend="Quantidade de Alunos"
                horizontal={true}
              />
            </CardContent>
          </Card>
        );
      case "evolucao":
        return (
          <Card key="evolucao" className={cardClassName}>
            <CardHeader>
              <CardTitle>Evolução de Matrículas</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <LineChart
                data={[dataEvolutionTotal, dataEvolutionAEE]}
                labels={labelsEvolution}
                legends={["Total de Alunos", "Atendimento Especializado (AEE)"]}
                colors={["#2563eb", "#f59e0b"]}
              />
            </CardContent>
          </Card>
        );
      case "porMunicipio":
        return (
          <Card key="porMunicipio" className={cardClassName}>
            <CardHeader>
              <CardTitle>Distribuição por Município</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center max-h-[450px]">
              <PieChart
                data={dataCities}
                labels={labelsCities}
                colors={[
                  "#3b82f6",
                  "#ef4444",
                  "#f59e0b",
                  "#10b981",
                  "#8b5cf6",
                ]}
              />
            </CardContent>
          </Card>
        );
      case "relatoriosPorMes":
        return (
          <Card key="relatoriosPorMes" className={cardClassName}>
            <CardHeader>
              <CardTitle>Relatórios por Mês</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center min-h-[300px]">
              <BarChart
                data={dataRelatoriosPorMes}
                labels={meses}
                legend="Quantidade de Relatórios"
              />
            </CardContent>
          </Card>
        );
      case "profissionais":
        return (
          <Card key="profissionais" className={cardClassName}>
            <CardHeader>
              <CardTitle>Distribuição por Profissional</CardTitle>
            </CardHeader>
            <CardContent className="pl-2 flex justify-center items-center max-h-[450px]">
              <PieChart
                data={dataProfissionais}
                labels={labelsProfissionais}
                colors={["#3b82f6", "#ef4444", "#f59e0b"]}
              />
            </CardContent>
          </Card>
        );
      case "relatoriosRecentes":
        return (
          <Card key="relatoriosRecentes">
            <CardHeader>
              <CardTitle>Relatórios Recentes</CardTitle>
              <CardDescription>
                Últimos relatórios biopsicossociais gerados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {state.estatisticas?.reports != null &&
                state.estatisticas.reports.length > 0 ? (
                  state.estatisticas.reports?.map((relatorio, index) => {
                    const schoolName = relatorio.student.schoolName?.trim();
                    const subtitle = schoolName
                      ? `${schoolName} • ${relatorio.localCreatedAt}`
                      : relatorio.localCreatedAt;

                    return (
                      <div key={index} className="flex items-center">
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none">
                            {relatorio.student.fullName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {subtitle}
                          </p>
                        </div>
                        <div className="ml-auto font-medium">
                          {relatorio.status === "Completo" ? (
                            <Badge className="bg-green-500">Concluído</Badge>
                          ) : relatorio.status === "Em andamento" ? (
                            <Badge className="bg-yellow-500">Em andamento</Badge>
                          ) : (
                            <Badge className="bg-blue-500">Pendente</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p>Nenhum relatório foi encontrado</p>
                )}
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <Tabs
      defaultValue={activeTab}
      value={activeTab}
      onValueChange={setActiveTab}
      className="space-y-4 "
    >
      <div className="overflow-x-auto max-w-full pb-1">
        <TabsList className="inline-flex w-max min-w-full sm:min-w-0 flex-nowrap justify-start">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="whitespace-nowrap shrink-0">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="space-y-4">
          {tab.id === "reports"
            ? renderSection("relatoriosRecentes", "col-span-1")
            : tab.rows.map((row, rowIndex) => (
                <div
                  key={`${tab.id}-row-${rowIndex}`}
                  className={
                    row.cols === 3
                      ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                      : "grid gap-4 md:grid-cols-2"
                  }
                >
                  {row.sections.map((sectionId) => {
                    const spanFull = row.cols === 2 && row.sections.length === 1;
                    return renderSection(
                      sectionId,
                      spanFull ? "col-span-1 md:col-span-2" : "col-span-1"
                    );
                  })}
                </div>
              ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}
