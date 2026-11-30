import { useState, useEffect, useCallback, useMemo } from 'react';
import type { ProfessionalConfig } from '@/source/model/entities/gestao-escola';
import type { GestaoEscolaRepository } from '@/source/model/repositories/gestao-escola/GestaoEscolaRepository';
import { GestaoEscolaRepositoryImpl } from '@/source/infrastructure/gestao-escola/GestaoEscolaRepositoryImpl';
import { useSecureFetch } from '@/hooks/useSecureFetch';
import { usePlanStatus } from '@/source/view-model/plan/usePlanStatus';
import { useToast } from '@/hooks/use-toast';

export const DEACTIVATION_WARNING_MESSAGE =
  'Usuários já cadastrados deste tipo continuam ativos. Apenas novos cadastros serão recusados.';

export const SOCIAL_WORK_TOOLTIP_MESSAGE =
  'Entre em contato com o suporte para habilitar esta opção.';

export interface UseConfiguracoesEscolaOptions {
  repository?: GestaoEscolaRepository;
}

export function useConfiguracoesEscolaViewModel(options?: UseConfiguracoesEscolaOptions) {
  const { secureFetch } = useSecureFetch();
  const { toast } = useToast();
  const { isReadOnly } = usePlanStatus();

  const repository = useMemo(
    () => options?.repository || new GestaoEscolaRepositoryImpl(secureFetch),
    [options?.repository, secureFetch]
  );

  const [initialConfig, setInitialConfig] = useState<ProfessionalConfig | null>(null);
  const [psychologistEnabled, setPsychologistEnabled] = useState<boolean>(false);
  const [psychopedagogueEnabled, setPsychopedagogueEnabled] = useState<boolean>(false);
  const [socialWorkEnabled, setSocialWorkEnabled] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const config = await repository.getProfessionalConfig();
      setInitialConfig(config);
      setPsychologistEnabled(!!config.psychologistEnabled);
      setPsychopedagogueEnabled(!!config.psychopedagogueEnabled);
      setSocialWorkEnabled(!!config.socialWorkEnabled);
    } catch (err: any) {
      const msg = err?.message || 'Falha ao carregar configurações de profissionais';
      setError(msg);
      toast({
        title: 'Erro',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [repository, toast]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  // Warning when turning off a switch that was originally ON
  const showDeactivationWarning = useMemo(() => {
    if (!initialConfig) return false;
    const psychologistDisabled = initialConfig.psychologistEnabled && !psychologistEnabled;
    const psychopedagogueDisabled = initialConfig.psychopedagogueEnabled && !psychopedagogueEnabled;
    return psychologistDisabled || psychopedagogueDisabled;
  }, [initialConfig, psychologistEnabled, psychopedagogueEnabled]);

  const hasChanges = useMemo(() => {
    if (!initialConfig) return false;
    return (
      psychologistEnabled !== initialConfig.psychologistEnabled ||
      psychopedagogueEnabled !== initialConfig.psychopedagogueEnabled
    );
  }, [initialConfig, psychologistEnabled, psychopedagogueEnabled]);

  const save = useCallback(async () => {
    if (isReadOnly) {
      toast({
        title: 'Operação bloqueada',
        description: 'Ação não permitida com assinatura em atraso ou vencida.',
        variant: 'destructive',
      });
      return false;
    }

    setIsSaving(true);
    try {
      // PUT sends only psychologistEnabled and psychopedagogueEnabled (without socialWorkEnabled)
      await repository.updateProfessionalConfig({
        psychologistEnabled,
        psychopedagogueEnabled,
      });

      setInitialConfig((prev) => ({
        psychologistEnabled,
        psychopedagogueEnabled,
        socialWorkEnabled: prev?.socialWorkEnabled ?? false,
      }));

      toast({
        title: 'Configurações salvas',
        description: 'As configurações de profissionais foram atualizadas com sucesso.',
      });
      return true;
    } catch (err: any) {
      const msg = err?.message || 'Falha ao salvar configurações';
      toast({
        title: 'Erro ao salvar',
        description: msg,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [isReadOnly, repository, psychologistEnabled, psychopedagogueEnabled, toast]);

  return {
    isLoading,
    isSaving,
    isReadOnly,
    error,
    psychologistEnabled,
    setPsychologistEnabled,
    psychopedagogueEnabled,
    setPsychopedagogueEnabled,
    socialWorkEnabled,
    showDeactivationWarning,
    deactivationWarningMessage: DEACTIVATION_WARNING_MESSAGE,
    socialWorkTooltipMessage: SOCIAL_WORK_TOOLTIP_MESSAGE,
    hasChanges,
    save,
    reload: loadConfig,
  };
}
