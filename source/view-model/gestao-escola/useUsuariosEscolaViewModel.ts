import { useState, useEffect, useCallback, useMemo } from 'react';
import type {
  SchoolUser,
  SchoolUsersSummary,
  ProfessionalConfig,
  SchoolUserType,
  RegisterSchoolUserInput,
} from '@/source/model/entities/gestao-escola';
import { ApiError } from '@/source/model/entities/gestao-escola';
import type { GestaoEscolaRepository } from '@/source/model/repositories/gestao-escola/GestaoEscolaRepository';
import { GestaoEscolaRepositoryImpl } from '@/source/infrastructure/gestao-escola/GestaoEscolaRepositoryImpl';
import { useSecureFetch } from '@/hooks/useSecureFetch';
import { usePlanStatus } from '@/source/view-model/plan/usePlanStatus';
import { formatUsersCounter } from '@/source/view-model/plan/formatUsersCounter';
import { useToast } from '@/hooks/use-toast';

const SESSION_STORAGE_KEY = 'gestaoEscola.usuarios.state';

export interface UseUsuariosEscolaOptions {
  repository?: GestaoEscolaRepository;
}

export interface StoredPaginationState {
  page: number;
  pageSize: number;
  searchTerm: string;
}

export function useUsuariosEscolaViewModel(options?: UseUsuariosEscolaOptions) {
  const { secureFetch } = useSecureFetch();
  const { toast } = useToast();
  const { isReadOnly } = usePlanStatus();

  const repository = useMemo(
    () => options?.repository || new GestaoEscolaRepositoryImpl(secureFetch),
    [options?.repository, secureFetch]
  );

  // Initial state from sessionStorage if available
  const [page, setPageState] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return typeof parsed.page === 'number' && parsed.page > 0 ? parsed.page : 1;
      }
    } catch {}
    return 1;
  });

  const [pageSize, setPageSizeState] = useState<number>(() => {
    if (typeof window === 'undefined') return 10;
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return typeof parsed.pageSize === 'number' && parsed.pageSize > 0 ? parsed.pageSize : 10;
      }
    } catch {}
    return 10;
  });

  const [searchTerm, setSearchTermState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return typeof parsed.searchTerm === 'string' ? parsed.searchTerm : '';
      }
    } catch {}
    return '';
  });

  const [users, setUsers] = useState<SchoolUser[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [summary, setSummary] = useState<SchoolUsersSummary>({ used: 0, max: 0 });
  const [professionalConfig, setProfessionalConfig] = useState<ProfessionalConfig | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isDeactivating, setIsDeactivating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [userToDeactivate, setUserToDeactivate] = useState<SchoolUser | null>(null);
  const [firstAccessNotice, setFirstAccessNotice] = useState<{
    fullName: string;
    email: string;
  } | null>(null);

  // Sync state to sessionStorage
  const saveStateToSession = useCallback(
    (nextState: Partial<StoredPaginationState>) => {
      if (typeof window === 'undefined') return;
      try {
        const current: StoredPaginationState = {
          page: nextState.page ?? page,
          pageSize: nextState.pageSize ?? pageSize,
          searchTerm: nextState.searchTerm ?? searchTerm,
        };
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(current));
      } catch {}
    },
    [page, pageSize, searchTerm]
  );

  const setPage = useCallback(
    (newPage: number) => {
      setPageState(newPage);
      saveStateToSession({ page: newPage });
    },
    [saveStateToSession]
  );

  const setPageSize = useCallback(
    (newPageSize: number) => {
      setPageSizeState(newPageSize);
      setPageState(1);
      saveStateToSession({ pageSize: newPageSize, page: 1 });
    },
    [saveStateToSession]
  );

  const setSearchTerm = useCallback(
    (term: string) => {
      setSearchTermState(term);
      setPageState(1);
      saveStateToSession({ searchTerm: term, page: 1 });
    },
    [saveStateToSession]
  );

  // Load users & summary
  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await repository.listUsers({
        page,
        pageSize,
        searchTerm: searchTerm.trim() || undefined,
      });
      setUsers(result.items);
      setTotal(result.total);
      setSummary(result.summary);
    } catch (err: any) {
      const msg = err?.message || 'Falha ao carregar usuários da escola';
      setError(msg);
      toast({
        title: 'Erro',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [repository, page, pageSize, searchTerm, toast]);

  // Load professional config for available types
  const loadProfessionalConfig = useCallback(async () => {
    try {
      const config = await repository.getProfessionalConfig();
      setProfessionalConfig(config);
    } catch {
      // Fallback: only Teacher available if config fails to load
    }
  }, [repository]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    loadProfessionalConfig();
  }, [loadProfessionalConfig]);

  // Available types in registration selector
  const availableTypes: SchoolUserType[] = useMemo(() => {
    const types: SchoolUserType[] = ['Teacher'];
    if (professionalConfig?.psychologistEnabled) {
      types.push('Psychologist');
    }
    if (professionalConfig?.psychopedagogueEnabled) {
      types.push('Psychopedagogue');
    }
    return types;
  }, [professionalConfig]);

  // Formatted counter string
  const usersCounterText = useMemo(
    () => formatUsersCounter(summary.used, summary.max),
    [summary.used, summary.max]
  );

  // Register user
  const registerUser = useCallback(
    async (input: RegisterSchoolUserInput) => {
      if (isReadOnly) {
        toast({
          title: 'Operação bloqueada',
          description: 'Ação não permitida com assinatura em atraso ou vencida.',
          variant: 'destructive',
        });
        return false;
      }

      setIsRegistering(true);
      setError(null);
      try {
        await repository.registerUser(input);
        setIsModalOpen(false);
        setFirstAccessNotice({
          fullName: input.fullName,
          email: input.email,
        });
        toast({
          title: 'Usuário cadastrado com sucesso',
          description: 'O usuário foi cadastrado. Repasse as instruções de primeiro acesso.',
        });
        await loadUsers();
        return true;
      } catch (err: any) {
        if (
          err instanceof ApiError &&
          (err.status === 402 || err.errorCode === 'USER_LIMIT_EXCEEDED')
        ) {
          // 402 is handled by useSecureFetch & PlanBlockProvider (UpgradeModal).
          // Do not show duplicate toast; close the modal so user sees the upgrade modal.
          setIsModalOpen(false);
          return false;
        }

        const msg = err?.message || 'Falha ao cadastrar usuário';
        toast({
          title: 'Erro no cadastro',
          description: msg,
          variant: 'destructive',
        });
        return false;
      } finally {
        setIsRegistering(false);
      }
    },
    [isReadOnly, repository, loadUsers, toast]
  );

  // Deactivate user
  const confirmDeactivate = useCallback(async () => {
    if (!userToDeactivate) return;
    if (isReadOnly) {
      toast({
        title: 'Operação bloqueada',
        description: 'Ação não permitida com assinatura em atraso ou vencida.',
        variant: 'destructive',
      });
      setUserToDeactivate(null);
      return;
    }

    setIsDeactivating(true);
    try {
      await repository.deactivateUser(userToDeactivate.id);
      toast({
        title: 'Usuário desativado',
        description: `O acesso de ${userToDeactivate.fullName} foi desativado com sucesso.`,
      });
      setUserToDeactivate(null);
      await loadUsers();
    } catch (err: any) {
      const msg = err?.message || 'Falha ao desativar usuário';
      toast({
        title: 'Erro ao desativar',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsDeactivating(false);
    }
  }, [userToDeactivate, isReadOnly, repository, loadUsers, toast]);

  return {
    users,
    total,
    summary,
    usersCounterText,
    availableTypes,
    isLoading,
    isRegistering,
    isDeactivating,
    isReadOnly,
    error,
    page,
    pageSize,
    searchTerm,
    setPage,
    setPageSize,
    setSearchTerm,
    refresh: loadUsers,
    isModalOpen,
    setIsModalOpen,
    userToDeactivate,
    setUserToDeactivate,
    firstAccessNotice,
    setFirstAccessNotice,
    registerUser,
    confirmDeactivate,
  };
}
