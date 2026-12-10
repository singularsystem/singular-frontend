export interface DashboardVisibility {
  // grupo Recurso_Relatorio_Bio <- FEATURE_MATRIX.relatoriosBio.plans
  cardRelatoriosBio: boolean;
  chartRelatoriosPorMes: boolean;
  chartProfissionais: boolean;
  tabRelatorios: boolean;
  pdfResumoRelatorios: boolean;
  pdfRelatoriosPorMes: boolean;
  pdfProfissionais: boolean;
  pdfRelatoriosRecentes: boolean;

  // grupo Recurso_Geografico <- FEATURE_MATRIX.escolas.plans
  cardTotalAlunosMunicipios: boolean;
  cardComparativoMunicipio: boolean;
  cardEscolas: boolean;
  chartPorMunicipio: boolean;
  chartPorEscola: boolean;
  filterEstado: boolean;
  filterMunicipio: boolean;
  filterEscola: boolean;
  formTotalMunicipio: boolean;
  pdfAlunosPorMunicipio: boolean;
  pdfTotalConfiguradoPorMunicipio: boolean;
  pdfAlunosPorEscola: boolean;
  pdfResumoEscolas: boolean;
  pdfResumoMunicipios: boolean;
  pdfComparativo: boolean;
  pdfCabecalhoGeografico: boolean;
  fetchGeografia: boolean;
  sendGeographicFilters: boolean;

  // grupo fixo (nunca depende do plano)
  alwaysCards: true;
  alwaysCharts: true;
  alwaysFilters: true;

  // fora da matriz
  usageBlock: boolean;
  hidesEmptyProfessionals: boolean;
}

export type DashboardCardId =
  | 'total_alunos_municipios'
  | 'total_alunos'
  | 'comparativo_municipio_filtrado'
  | 'estudos_de_caso'
  | 'escolas'
  | 'paees_concluidos'
  | 'peis_concluidos'
  | 'total_alunos_aee'
  | 'total_alunos_transtornos_com'
  | 'total_alunos_transtornos_sem';

export type DashboardSectionId =
  | 'genero'
  | 'matricula'
  | 'deficiencia'
  | 'idade'
  | 'porEscola'
  | 'evolucao'
  | 'porMunicipio'
  | 'relatoriosPorMes'
  | 'profissionais'
  | 'relatoriosRecentes';

export type DashboardTabId = 'overview' | 'analytics' | 'reports';

export interface DashboardTabRow {
  cols: 2 | 3;
  sections: DashboardSectionId[];
}

export interface DashboardTab {
  id: DashboardTabId;
  label: string;
  rows: DashboardTabRow[];
}

export type DashboardPdfSectionId =
  | 'resumo_total_alunos'
  | 'resumo_aee'
  | 'resumo_transtornos'
  | 'resumo_relatorios_bio'
  | 'resumo_estudos_caso'
  | 'resumo_escolas'
  | 'resumo_total_municipios'
  | 'resumo_comparativo'
  | 'resumo_cobertura_municipio'
  | 'genero'
  | 'matricula'
  | 'deficiencia'
  | 'idade'
  | 'porEscola'
  | 'porMunicipio'
  | 'totalConfiguradoPorMunicipio'
  | 'cadastrosTotaisPorMes'
  | 'cadastrosAeePorMes'
  | 'relatoriosPorMes'
  | 'profissionais'
  | 'relatoriosRecentes';

export interface DashboardPdfHeaderField {
  label: string;
  value: string;
}
