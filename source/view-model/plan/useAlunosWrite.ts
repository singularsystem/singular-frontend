import { usePlanAccess } from './usePlanAccess';
import { usePlanStatus } from './usePlanStatus';
import {
  getAlunosWritePermissions,
  type AlunosWritePermissions,
} from './getAlunosWritePermissions';

export interface UseAlunosWriteResult extends AlunosWritePermissions {
  isLoading: boolean;
}

export function useAlunosWrite(): UseAlunosWriteResult {
  const { allowed, isLoading } = usePlanAccess('alunosEscrita');
  const { accessMode, quota } = usePlanStatus();

  const permissions = getAlunosWritePermissions(allowed, accessMode, quota.state);

  return {
    ...permissions,
    isLoading,
  };
}
