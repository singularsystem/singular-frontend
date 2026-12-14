import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export const ADMIN_TEXTS = {
  navigation: {
    tenantsTab: "Tenants e Assinaturas",
    auditTab: "Auditoria",
    checkoutTab: "Eventos de Checkout",
    backToList: "Voltar para Tenants",
  },
  tenantsList: {
    title: "Painel Administrativo da Plataforma",
    subtitle:
      "Gerencie assinaturas, cotas, vigências, configurações profissionais e trilha de auditoria de todos os tenants.",
    createButton: "Nova Assinatura",
    searchPlaceholder: "Buscar por tenantId, nome ou e-mail do titular...",
    planFilterLabel: "Plano",
    statusFilterLabel: "Status",
    allPlans: "Todos os planos",
    allStatuses: "Todos os status",
    emptyTitle: "Nenhum tenant encontrado",
    emptyDescription: "Ajuste os filtros aplicados ou crie uma nova assinatura manual.",
    columns: {
      tenant: "Tenant / Titular",
      plan: "Plano",
      status: "Status",
      studentsQuota: "Alunos (Uso / Cota)",
      usersLimit: "Usuários (Uso / Limite)",
      period: "Vigência",
      actions: "Ações",
    },
    unlimitedLabel: "Ilimitado",
    viewDetail: "Detalhes",
  },
  subscriptionStatus: {
    Active: "Ativa",
    PastDue: "Pagamento pendente",
    Suspended: "Suspensa",
    Cancelled: "Cancelada",
  } as Record<SubscriptionStatus, string>,
  tenantDetail: {
    title: "Detalhe do Tenant",
    notFoundTitle: "Tenant não encontrado",
    notFoundDescription:
      "O identificador informado não possui nenhuma assinatura registrada na plataforma.",
    checkoutShortcut: "Ver eventos de checkout vinculados",
    subscriptionSection: "Assinatura Corrente",
    actionsSection: "Operações da Assinatura",
    professionalConfigSection: "Habilitação de Profissionais",
    historySection: "Histórico de Assinaturas",
    usersSection: "Usuários do Tenant (Metadados)",
    auditSection: "Auditoria Recente (até 20 eventos)",
    subordinatesDowngradeWarning:
      "Atenção: ao trocar de Empresa para Standard ou Golden, os usuários subordinados existentes permanecem ativos com suas roles atuais (decisão pendente sobre restrição de acesso).",
    actions: {
      changePlan: "Trocar Plano",
      changeQuota: "Alterar Cota",
      extend: "Estender Vigência",
      suspend: "Suspender",
      reactivate: "Reativar",
      cancel: "Cancelar",
      saveProfessionalConfig: "Salvar Configuração Profissional",
    },
    cancelledNotice:
      "Esta assinatura está cancelada (estado final). Para atender o cliente novamente, crie uma nova assinatura.",
    concurrentReloadNotice:
      "Esta assinatura foi alterada por outra sessão. Os dados foram recarregados automaticamente — revise antes de tentar novamente.",
    quotaExceededWarning: (used: number, limit: number) =>
      `Atenção: o uso atual (${used} alunos) ultrapassa o limite configurado (${limit}). A operação foi concluída sem excluir nenhum aluno, mas novos cadastros estarão bloqueados.`,
    usersExceededWarning: (used: number, limit: number) =>
      `Atenção: existem ${used} usuários subordinados ativos, acima do novo limite (${limit}). Novos cadastros estarão bloqueados.`,
    subordinatesRetainedNotice: (count: number) =>
      `${count} usuário(s) subordinado(s) foram mantidos ativos após a troca de plano.`,
    firstAccessEmailFailedNotice:
      "Assinatura criada, porém o envio do e-mail de primeiro acesso falhou. A falha foi registrada na auditoria.",
  },
  confirmDialog: {
    reasonLabel: "Motivo da ação (obrigatório: 10 a 500 caracteres)",
    reasonPlaceholder:
      "Descreva a justificativa operacional ou comercial desta alteração...",
    reasonCounter: (len: number) => `${len}/500 caracteres`,
    reasonTooShort: "Informe pelo menos 10 caracteres.",
    reasonTooLong: "Máximo de 500 caracteres.",
    targetTenantLabel: "Tenant alvo",
    effectLabel: "Efeito esperado",
    newEndDateLabel: "Nova data de término (opcional; obrigatória se vencida)",
    confirmButton: "Confirmar ação",
    cancelButton: "Voltar",
  },
  createDialog: {
    title: "Criar Assinatura Manual",
    description:
      "Provisiona um novo titular e assinatura ativa ou reaproveita titular com assinatura cancelada.",
    emailLabel: "E-mail do titular",
    buyerNameLabel: "Nome completo do titular",
    planLabel: "Plano",
    startDateLabel: "Data de início",
    endDateLabel: "Data de término (padrão: 30 dias após início)",
    quotaLabel: "Cota de alunos (0 = ilimitado; vazio = padrão do plano)",
    maxUsersLabel: "Limite de usuários (0 = ilimitado; vazio = padrão do plano)",
    submitButton: "Criar Assinatura",
  },
  audit: {
    title: "Trilha de Auditoria Administrativa",
    subtitle:
      "Registros imutáveis de todas as operações realizadas pelo Painel Admin da Plataforma.",
    retentionLabel: "Política de retenção:",
    emptyTitle: "Nenhum registro de auditoria",
    emptyDescription: "Não foram encontrados eventos para os filtros selecionados.",
    filters: {
      tenantId: "Tenant ID",
      actorUserId: "Autor (User ID)",
      action: "Ação",
      fromUtc: "De (UTC)",
      toUtc: "Até (UTC)",
      apply: "Filtrar",
      clear: "Limpar",
    },
    invalidDateRange: "A data inicial (De) não pode ser posterior à data final (Até).",
  },
  checkoutEvents: {
    title: "Eventos de Checkout e Webhooks",
    subtitle:
      "Consulta integrada de recepção, processamento e reprocessamento manual de eventos de pagamento.",
    revealPayloadButton: "Revelar payload",
    hidePayloadButton: "Ocultar payload",
    reprocessButton: "Reprocessar",
    reprocessEffect:
      "O evento será re-enfileirado no Hangfire para nova tentativa de processamento idempotente.",
    emptyTitle: "Nenhum evento de checkout encontrado",
    emptyDescription: "Ajuste os filtros de período, gateway, pedido ou status.",
  },
  common: {
    loading: "Carregando...",
    previousPage: "Anterior",
    nextPage: "Próxima",
    pageInfo: (page: number, totalPages: number, total: number) =>
      `Página ${page} de ${Math.max(1, totalPages)} (${total} registros)`,
    genericError: "Não foi possível concluir a operação.",
    inProgressError: "Ação em andamento. Aguarde antes de reenviar.",
    bodyMismatchError: "Ação já em andamento ou concluída com dados diferentes.",
  },
} as const;
