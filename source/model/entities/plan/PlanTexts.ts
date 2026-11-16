export const PLAN_TEXTS = {
  modal: {
    quota: {
      title: "Limite de alunos atingido",
      getMessage: (current: number, max: number) =>
        `Você atingiu o limite de ${current} de ${max} alunos do seu plano. Faça upgrade para continuar cadastrando novos alunos.`,
    },
    userLimit: {
      title: "Limite de usuários atingido",
      getMessage: (current: number, max: number) =>
        `Você atingiu o limite de ${current} de ${max} usuários do seu plano. Faça upgrade para continuar cadastrando novos membros da equipe.`,
    },
    featureUnavailable: {
      title: "Recurso não disponível",
      message:
        "Este recurso está disponível nos planos Empresa e Público. Faça upgrade para ter acesso completo.",
    },
    pastDue: {
      title: "Assinatura vencida",
      message:
        "Sua assinatura está com pagamento pendente. Regularize seu pagamento para continuar editando e cadastrando informações no sistema.",
    },
    suspended: {
      title: "Assinatura suspensa",
      message:
        "Sua assinatura está suspensa. Regularize seu pagamento para restaurar o acesso completo ao sistema.",
    },
    cancelled: {
      title: "Assinatura cancelada",
      message:
        "Sua assinatura foi cancelada. Regularize seu plano para voltar a utilizar o sistema.",
    },
    cta: {
      upgrade: "Fazer upgrade",
      regularize: "Regularizar pagamento",
      unavailable: "Link de checkout indisponível. Entre em contato com o suporte.",
    },
  },
  banner: {
    pastDue: "Assinatura vencida: apenas consulta é permitida",
  },
  blockedScreen: {
    suspended: {
      title: "Acesso bloqueado: assinatura suspensa",
      message:
        "Sua assinatura encontra-se suspensa devido a pendências de pagamento. Regularize sua assinatura para recuperar o acesso às funcionalidades do sistema.",
    },
    cancelled: {
      title: "Acesso bloqueado: assinatura cancelada",
      message:
        "Sua assinatura está cancelada. Caso deseje continuar utilizando o sistema, regularize sua conta ou assine um novo plano.",
    },
    perfilLink: "Acessar meu perfil",
    logoutButton: "Sair do sistema",
  },
  comparison: {
    standardCaseQuota: "Com cota de alunos",
    features: {
      caseStudies: "Estudo de Caso / PEI / PAEE",
      biopsychosocial: "Relatórios Biopsicossociais e Acompanhamento",
      teamUsers: "Gestão de Equipe e Usuários",
      schoolConfig: "Configurações Especializadas da Escola",
    },
  },
  gestaoEscola: {
    socialWorkTooltip: "Entre em contato com o suporte para habilitar esta opção.",
    disableWarning:
      "Usuários já cadastrados deste tipo continuam ativos. Apenas novos cadastros serão recusados.",
    firstAccessNotice:
      "Usuário escolar cadastrado com sucesso! Uma senha provisória foi definida. Repasse as credenciais ao usuário para que realize o primeiro acesso e defina uma nova senha.",
  },
  quotaIndicator: {
    format: (used: number, max: number) => `${used} de ${max} alunos`,
  },
  common: {
    emptyFallback: "—",
  },
} as const;
