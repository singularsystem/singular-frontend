import type { PlanType } from './PlanType';

export type FeatureId =
  | 'dashboard'
  | 'escolas'
  | 'alunos'
  | 'professorQuestionario'
  | 'questionario'
  | 'professorTriagem'
  | 'triagem'
  | 'estudoDeCaso'
  | 'estudoCaso'
  | 'livroDidatico'
  | 'livroRegistro'
  | 'relatoriosBio'
  | 'relatorios'
  | 'paee'
  | 'pei'
  | 'relatorioFinalAee'
  | 'relatorioAEE'
  | 'acompEstudosCaso'
  | 'acompanhamentoEstudoCaso'
  | 'acompBio'
  | 'acompanhamentoBiopsicossocial'
  | 'questionariosDiagnosticos'
  | 'questionarios'
  | 'usuariosAdmin'
  | 'usuarios'
  | 'neckbook'
  | 'ajuda'
  | 'centralAjuda'
  | 'perfil'
  | 'escolaUsuarios'
  | 'usuariosEscola'
  | 'escolaConfiguracoes'
  | 'configuracoesEscola'
  | 'alunosEscrita'
  | 'alunosImportacao';

export interface FeatureRule {
  id: FeatureId;
  href: string;
  plans: readonly PlanType[] | 'all';
  roles: readonly string[];
  privateRoles?: readonly string[];
  showInMenu: boolean;
}

export const FEATURE_MATRIX: Record<FeatureId, FeatureRule> = {
  dashboard: {
    id: 'dashboard',
    href: '/dashboard',
    plans: 'all',
    roles: [
      'admin',
      'secretary',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  escolas: {
    id: 'escolas',
    href: '/escolas',
    plans: ['Publico'],
    roles: [
      'admin',
      'principal',
      'secretary',
      'coordinator',
      'municipalmanager',
      'teacher',
    ],
    showInMenu: true,
  },
  alunos: {
    id: 'alunos',
    href: '/alunos',
    plans: 'all',
    roles: [
      'admin',
      'principal',
      'secretary',
      'coordinator',
      'municipalmanager',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  professorQuestionario: {
    id: 'professorQuestionario',
    href: '/professor-questionario',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  professorTriagem: {
    id: 'professorTriagem',
    href: '/professor-triagem',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  estudoDeCaso: {
    id: 'estudoDeCaso',
    href: '/professor-avaliacao',
    plans: 'all',
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  livroDidatico: {
    id: 'livroDidatico',
    href: '/livros/gerar',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  relatoriosBio: {
    id: 'relatoriosBio',
    href: '/relatorios',
    plans: ['Empresa', 'Publico'],
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
    ],
    showInMenu: true,
  },
  paee: {
    id: 'paee',
    href: '/paee',
    plans: 'all',
    roles: [
      'admin',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  pei: {
    id: 'pei',
    href: '/pei',
    plans: 'all',
    roles: [
      'admin',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  relatorioFinalAee: {
    id: 'relatorioFinalAee',
    href: '/relatorio-aee',
    plans: 'all',
    roles: [
      'coordinator',
      'secretary',
      'principal',
      'municipalmanager',
      'admin',
    ],
    showInMenu: true,
  },
  acompEstudosCaso: {
    id: 'acompEstudosCaso',
    href: '/acompanhamento-estudos-caso',
    plans: ['Publico'],
    roles: ['secretary', 'admin'],
    showInMenu: true,
  },
  acompBio: {
    id: 'acompBio',
    href: '/acompanhamento-biopsicossocial',
    plans: ['Empresa', 'Publico'],
    roles: ['secretary', 'admin'],
    showInMenu: true,
  },
  questionariosDiagnosticos: {
    id: 'questionariosDiagnosticos',
    href: '/questionarios',
    plans: ['Empresa', 'Publico'],
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: false,
  },
  usuariosAdmin: {
    id: 'usuariosAdmin',
    href: '/usuarios',
    plans: ['Publico'],
    roles: ['admin'],
    showInMenu: true,
  },
  ajuda: {
    id: 'ajuda',
    href: '/ajuda',
    plans: 'all',
    roles: [
      'admin',
      'secretary',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  perfil: {
    id: 'perfil',
    href: '/perfil',
    plans: 'all',
    roles: [
      'admin',
      'secretary',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: false,
  },
  escolaUsuarios: {
    id: 'escolaUsuarios',
    href: '/escola/usuarios',
    plans: ['Empresa'],
    roles: ['schooladmin'],
    showInMenu: true,
  },
  escolaConfiguracoes: {
    id: 'escolaConfiguracoes',
    href: '/escola/configuracoes',
    plans: ['Empresa'],
    roles: ['schooladmin'],
    showInMenu: true,
  },
  alunosEscrita: {
    id: 'alunosEscrita',
    href: '/alunos/cadastro',
    plans: 'all',
    roles: ['admin', 'secretary'],
    privateRoles: ['autonomousprofessional', 'schooladmin'],
    showInMenu: false,
  },
  alunosImportacao: {
    id: 'alunosImportacao',
    href: '/alunos/importar',
    plans: ['Publico'],
    roles: ['admin', 'secretary'],
    showInMenu: false,
  },
  neckbook: {
    id: 'neckbook',
    href: '/admin/neckbook-cotas',
    plans: 'all',
    roles: ['admin'],
    showInMenu: true,
  },
  questionario: {
    id: 'questionario',
    href: '/professor-questionario',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  triagem: {
    id: 'triagem',
    href: '/professor-triagem',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  estudoCaso: {
    id: 'estudoCaso',
    href: '/professor-avaliacao',
    plans: 'all',
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  livroRegistro: {
    id: 'livroRegistro',
    href: '/livros/gerar',
    plans: 'all',
    roles: ['admin', 'teacher'],
    showInMenu: true,
  },
  relatorios: {
    id: 'relatorios',
    href: '/relatorios',
    plans: ['Empresa', 'Publico'],
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
    ],
    showInMenu: true,
  },
  relatorioAEE: {
    id: 'relatorioAEE',
    href: '/relatorio-aee',
    plans: 'all',
    roles: [
      'coordinator',
      'secretary',
      'principal',
      'municipalmanager',
      'admin',
    ],
    showInMenu: true,
  },
  acompanhamentoEstudoCaso: {
    id: 'acompanhamentoEstudoCaso',
    href: '/acompanhamento-estudos-caso',
    plans: ['Publico'],
    roles: ['secretary', 'admin'],
    showInMenu: true,
  },
  acompanhamentoBiopsicossocial: {
    id: 'acompanhamentoBiopsicossocial',
    href: '/acompanhamento-biopsicossocial',
    plans: ['Empresa', 'Publico'],
    roles: ['secretary', 'admin'],
    showInMenu: true,
  },
  questionarios: {
    id: 'questionarios',
    href: '/questionarios',
    plans: ['Empresa', 'Publico'],
    roles: [
      'admin',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'principal',
      'municipalmanager',
      'coordinator',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: false,
  },
  usuarios: {
    id: 'usuarios',
    href: '/usuarios',
    plans: ['Publico'],
    roles: ['admin'],
    showInMenu: true,
  },
  centralAjuda: {
    id: 'centralAjuda',
    href: '/ajuda',
    plans: 'all',
    roles: [
      'admin',
      'secretary',
      'socialwork',
      'psychologist',
      'psychopedagogue',
      'teacher',
      'coordinator',
      'principal',
      'municipalmanager',
      'schooladmin',
      'autonomousprofessional',
    ],
    showInMenu: true,
  },
  usuariosEscola: {
    id: 'usuariosEscola',
    href: '/escola/usuarios',
    plans: ['Empresa'],
    roles: ['schooladmin'],
    showInMenu: true,
  },
  configuracoesEscola: {
    id: 'configuracoesEscola',
    href: '/escola/configuracoes',
    plans: ['Empresa'],
    roles: ['schooladmin'],
    showInMenu: true,
  },
};
