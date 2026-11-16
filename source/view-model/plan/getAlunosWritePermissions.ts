import type { AccessMode } from './getAccessMode';
import type { QuotaState } from './getQuotaState';

export interface AlunosWritePermissions {
  canWrite: boolean;
  canCreate: boolean;
  canEditOrRemove: boolean;
  createDisabledReason?: string;
  editDisabledReason?: string;
}

export function getAlunosWritePermissions(
  allowed: boolean,
  mode: AccessMode,
  quotaState: QuotaState
): AlunosWritePermissions {
  if (!allowed) {
    return {
      canWrite: false,
      canCreate: false,
      canEditOrRemove: false,
      createDisabledReason: 'Você não tem permissão para cadastrar alunos neste plano.',
      editDisabledReason: 'Você não tem permissão para editar ou excluir alunos neste plano.',
    };
  }

  const isReadOnly = mode === 'readOnly' || mode === 'blocked';
  const isLimit = quotaState === 'limit';

  let createDisabledReason: string | undefined = undefined;
  if (isReadOnly) {
    createDisabledReason = 'Assinatura vencida: apenas consulta é permitida.';
  } else if (isLimit) {
    createDisabledReason = 'Limite de alunos atingido no plano atual.';
  }

  const editDisabledReason = isReadOnly
    ? 'Assinatura vencida: apenas consulta é permitida.'
    : undefined;

  return {
    canWrite: true,
    canCreate: !isReadOnly && !isLimit,
    canEditOrRemove: !isReadOnly,
    createDisabledReason,
    editDisabledReason,
  };
}
