import { FAQ_DATA } from "@/lib/faq-data";
import type { FaqCategoria, FaqData, FaqPergunta, FaqPlanType } from "@/types/faq";

const ALL_PLANS: FaqPlanType[] = ["Standard", "Golden", "Empresa", "Publico"];
const PUBLIC_ONLY: FaqPlanType[] = ["Publico"];
const CLINICAL_PLANS: FaqPlanType[] = ["Empresa", "Publico"];
const PRIVATE_AUTONOMOUS: FaqPlanType[] = ["Standard", "Golden"];

const CATEGORY_PLANS: Record<string, FaqPlanType[]> = {
  escalas: CLINICAL_PLANS,
  cadastros: PUBLIC_ONLY,
};

const QUESTION_PLANS: Record<string, FaqPlanType[]> = {
  // Assinatura
  "ass-01": PUBLIC_ONLY,
  "ass-02": CLINICAL_PLANS,
  "ass-04": PUBLIC_ONLY,
  "ass-07": PUBLIC_ONLY,
  "ass-08": PUBLIC_ONLY,
  "ass-09": PUBLIC_ONLY,
  // Acesso
  "ace-01": PUBLIC_ONLY,
  "ace-02": PUBLIC_ONLY,
  "ace-03": PUBLIC_ONLY,
  // Alunos e relatórios
  "alu-01": PUBLIC_ONLY,
  "alu-02": PUBLIC_ONLY,
  "alu-03": PUBLIC_ONLY,
  "alu-04": PUBLIC_ONLY,
  "alu-05": PUBLIC_ONLY,
  "alu-06": CLINICAL_PLANS,
  "alu-07": PUBLIC_ONLY,
  "alu-08": PUBLIC_ONLY,
  // Relatórios
  "rel-03": PUBLIC_ONLY,
  "rel-04": CLINICAL_PLANS,
  // Escalas clínicas (não existem em Standard/Golden)
  "esc-01": CLINICAL_PLANS,
  "esc-02": CLINICAL_PLANS,
  "esc-03": CLINICAL_PLANS,
  "esc-04": CLINICAL_PLANS,
  "esc-05": CLINICAL_PLANS,
  // Dashboard / Relatório Geral AEE
  "das-01": PUBLIC_ONLY,
  "das-02": PUBLIC_ONLY,
  "das-03": PUBLIC_ONLY,
  "das-04": CLINICAL_PLANS,
  // Cadastros em lote / municipal
  "cad-01": PUBLIC_ONLY,
  "cad-02": PUBLIC_ONLY,
  "cad-03": PUBLIC_ONLY,
  "cad-04": PUBLIC_ONLY,
  "cad-05": PUBLIC_ONLY,
  "cad-06": PUBLIC_ONLY,
  // PDF e ajuda
  "pdf-02": PUBLIC_ONLY,
  "aju-01": PUBLIC_ONLY,
};

const PRIVATE_PLAN_QUESTIONS: FaqPergunta[] = [
  {
    id: "priv-planos-01",
    categoria: "dashboard",
    plans: PRIVATE_AUTONOMOUS,
    pergunta: "O que está incluído nos planos Standard e Golden?",
    introducao:
      "Os planos **Standard** e **Golden** foram feitos para professores e profissionais autônomos gerenciarem seus próprios alunos e documentos pedagógicos.",
    passos: [
      "Cadastro e gestão de alunos (até **5 alunos ativos** no plano Standard; **ilimitados** no plano Golden).",
      "Estudo de Caso completo (Questionário Neuropsicopedagógico + Triagem do Professor Regular).",
      "PAEE (Plano de Atendimento Educacional Especializado) com Escala Portage.",
      "PEI (Plano Educacional Individualizado) por série e disciplina.",
      "Assinatura digital e geração de PDFs oficiais com os seus dados profissionais.",
    ],
    bom_saber:
      "Escalas clínicas (como CARS, M-CHAT, SNAP-IV, Escala Adaptativa DI e Avaliação Cognitiva), Relatório Biopsicossocial, Relatório Geral AEE e importação em lote via planilha XLS não fazem parte dos planos Standard e Golden — são exclusivos dos planos Empresa e/ou Público.",
    palavras_chave: "plano golden standard incluido recursos escalas relatorio biopsicossocial diferenca",
  },
  {
    id: "priv-ass-01",
    categoria: "assinatura",
    plans: PRIVATE_AUTONOMOUS,
    pergunta: "Quando o botão \"Assinar\" fica disponível no meu Estudo de Caso, PAEE ou PEI?",
    introducao:
      "O botão **Assinar** só é liberado quando todas as perguntas obrigatórias do documento estão preenchidas e salvas.",
    passos: [
      "No **Estudo de Caso**, preencha todas as perguntas obrigatórias do Questionário (14) e da Triagem (38).",
      "No **PAEE**, conclua o Guia Portage e salve o formulário do PAEE.",
      "No **PEI**, responda e salve ao menos uma disciplina.",
      "Depois de concluído, clique em **Assinar** na tela de detalhes do documento para abrir o link de assinatura digital.",
    ],
    bom_saber:
      "Documentos incompletos ou em branco ficam bloqueados para impressão, exportação em PDF e assinatura digital, garantindo a validade do documento oficial.",
    palavras_chave: "assinar botao bloqueado estudo de caso incompleto paee pei assinatura digital",
  },
  {
    id: "priv-rascunho-01",
    categoria: "relatorios",
    plans: ALL_PLANS,
    pergunta: "Como funciona o salvamento de rascunho no PAEE e no PEI?",
    introducao:
      "Durante o preenchimento do **Guia Portage (PAEE)**, do **formulário PAEE** e do **PEI**, suas respostas são salvas automaticamente como rascunho neste dispositivo.",
    passos: [
      "Cada resposta selecionada já é salva automaticamente — e você também pode clicar em **Salvar rascunho** a qualquer momento.",
      "Se precisar sair da tela e voltar depois, o sistema exibirá um aviso **Rascunho encontrado** na listagem e na tela de criação.",
      "Clique em **Continuar** para retomar exatamente da pergunta em que parou.",
      "Quando finalizar e enviar o documento, o rascunho é limpo automaticamente.",
    ],
    bom_saber:
      "Os rascunhos ficam armazenados localmente no navegador deste dispositivo. Evite limpar os dados do navegador enquanto tiver uma avaliação em andamento.",
    palavras_chave: "rascunho salvar continuar sair perder respostas paee pei portage",
  },
  {
    id: "priv-alu-01",
    categoria: "alunos",
    plans: PRIVATE_AUTONOMOUS,
    pergunta: "Quem vê os alunos que eu cadastro? Preciso informar escola?",
    introducao:
      "Nos planos **Standard** e **Golden**, seus alunos e documentos são privados e visíveis apenas na sua conta.",
    passos: [
      "Para cadastrar um aluno, acesse **Alunos > Novo Aluno** e preencha os dados pessoais.",
      "Os **Dados Escolares** (estado, município e escola) são **opcionais** — você pode cadastrar e editar o aluno mesmo sem informar escola.",
      "Campos opcionais como CPF e Cartão SUS só são validados se preenchidos; se informar, precisam ser números válidos.",
      "A data de nascimento não pode estar no futuro.",
    ],
    bom_saber:
      "Use a barra de busca na tela de Alunos para filtrar rapidamente pelo nome do estudante.",
    palavras_chave: "alunos escola opcional editar cpf cartao sus busca filtro privacidade",
  },
  {
    id: "priv-ace-01",
    categoria: "acesso",
    plans: ["Standard", "Golden", "Empresa"],
    pergunta: "Como altero minha senha ou atualizo meus dados de perfil?",
    introducao:
      "Você mesmo pode atualizar seus dados pessoais, dados profissionais e senha a qualquer momento em **Meu Perfil**.",
    passos: [
      "Clique no seu nome no canto superior direito e acesse **Meu Perfil**.",
      "Edite nome completo, e-mail, sexo, data de nascimento, endereço ou município e clique em **Salvar Alterações**.",
      "Para trocar a senha, clique em **Alterar Senha**, informe sua senha atual e a nova senha (mínimo de 8 caracteres).",
      "Se esqueceu a senha antes de entrar, use a opção **Esqueci minha senha** na tela de login.",
    ],
    bom_saber:
      "Mantenha seu **Perfil Profissional** (registro, telefone, e-mail e logotipo) atualizado para que seus PDFs saiam com sua identificação correta.",
    palavras_chave: "senha perfil sexo data nascimento editar esqueci login conta",
  },
  {
    id: "priv-aju-01",
    categoria: "ajuda",
    plans: ["Standard", "Golden", "Empresa"],
    pergunta: "Como abrir um chamado para o suporte da plataforma?",
    introducao:
      "Se os passos do Guia Rápido não resolverem, copie o modelo abaixo e envie pelos canais oficiais de suporte da Singular System.",
    passos: [
      "Clique em **Copiar modelo** logo abaixo.",
      "Preencha seu nome, e-mail de acesso, plano e descreva o que aconteceu.",
      "Se possível, anexe uma captura de tela (sem expor sua senha).",
    ],
    palavras_chave: "suporte chamado ajuda contato erro problema",
  },
];

const PRIVATE_TICKET_TEMPLATE =
  "Nome: \nPlano (Standard / Golden / Empresa): \nE-mail de acesso (nunca envie a senha): \nTela onde ocorreu: \nData e horário: \nO que você tentou fazer: \nMensagem de erro exata (copie o texto): \nJá tentei: atualizar a página, sair e entrar, outro navegador/aparelho (sim/não): \nAnexe captura de tela ou vídeo curto.";

export function normalizeFaqPlan(planType?: string | null): FaqPlanType {
  const value = (planType || "").trim().toLowerCase();
  if (value === "standard") return "Standard";
  if (value === "golden") return "Golden";
  if (value === "empresa") return "Empresa";
  return "Publico";
}

function isAllowedForPlan(allowed: FaqPlanType[] | undefined, plan: FaqPlanType): boolean {
  if (!allowed || allowed.length === 0) return true;
  return allowed.includes(plan);
}

export function getFilteredFaqData(planType?: string | null): FaqData {
  const plan = normalizeFaqPlan(planType);
  const isPrivate = plan === "Standard" || plan === "Golden";

  const categorias: FaqCategoria[] = FAQ_DATA.categorias
    .filter((cat) => isAllowedForPlan(cat.plans ?? CATEGORY_PLANS[cat.id], plan))
    .map((cat) =>
      cat.id === "dashboard" && isPrivate
        ? { ...cat, titulo: "Meu plano e recursos" }
        : cat,
    );

  const allowedCategoryIds = new Set(categorias.map((c) => c.id));

  const baseQuestions = FAQ_DATA.perguntas.filter((q) => {
    if (!allowedCategoryIds.has(q.categoria)) return false;
    return isAllowedForPlan(q.plans ?? QUESTION_PLANS[q.id], plan);
  });

  const extraQuestions = PRIVATE_PLAN_QUESTIONS.filter((q) => {
    if (!allowedCategoryIds.has(q.categoria)) return false;
    return isAllowedForPlan(q.plans, plan);
  });

  const guiaRapido = FAQ_DATA.guia_rapido.map((step, idx) =>
    idx === 4 && plan !== "Publico"
      ? {
          passo: "Confira o seu perfil",
          detalhe: "Em Meu Perfil, revise seus dados pessoais e profissionais.",
        }
      : step,
  );

  const modeloDeChamado =
    plan === "Publico" ? FAQ_DATA.modelo_de_chamado : PRIVATE_TICKET_TEMPLATE;

  return {
    ...FAQ_DATA,
    guia_rapido: guiaRapido,
    modelo_de_chamado: modeloDeChamado,
    categorias,
    perguntas: [...extraQuestions, ...baseQuestions],
  };
}

export function getQuickChipsForPlan(planType?: string | null): string[] {
  const plan = normalizeFaqPlan(planType);
  if (plan === "Publico") {
    return [
      "assinar",
      "senha bloqueada",
      "não vejo alunos",
      "números diferentes",
      "editar relatório",
      "excluir PAEE",
      "planilha",
      "PDF",
    ];
  }
  if (plan === "Empresa") {
    return [
      "assinar",
      "rascunho",
      "editar perfil",
      "PDF",
      "senha",
      "escalas",
    ];
  }
  return [
    "plano Golden",
    "assinar",
    "rascunho",
    "escola opcional",
    "editar perfil",
    "PDF",
  ];
}
