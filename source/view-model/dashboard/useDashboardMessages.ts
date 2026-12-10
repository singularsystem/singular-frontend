import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type { DashboardVisibility } from "@/source/model/entities/dashboard/DashboardVisibility";
import type { DashboardState } from "./DashboardViewModel";

export interface DashboardMessagesHandlers {
  clearError: () => void;
  clearCitiesError: () => void;
  clearSchoolsError: () => void;
}

export interface DashboardMessagesResult {
  showEmptyPrivateNotice: boolean;
  emptyPrivateMessage: string;
}

export function useDashboardMessages(
  visibility: Pick<DashboardVisibility, "fetchGeografia">,
  state: Pick<
    DashboardState,
    | "error"
    | "errorCities"
    | "errorSchools"
    | "filters"
    | "isLoadingCities"
    | "cities"
    | "isLoadingSchools"
    | "schools"
    | "isLoading"
    | "estatisticas"
  >,
  handlers: DashboardMessagesHandlers,
): DashboardMessagesResult {
  const { clearError, clearCitiesError, clearSchoolsError } = handlers;

  useEffect(() => {
    if (state.error) {
      toast({
        title: DASHBOARD_TEXTS.toasts.statsError,
        description: state.error,
        variant: "destructive",
      });
      clearError();
    }
  }, [state.error, clearError]);

  useEffect(() => {
    if (state.errorCities) {
      if (visibility.fetchGeografia) {
        toast({
          title: DASHBOARD_TEXTS.toasts.citiesError,
          description: state.errorCities,
          variant: "destructive",
        });
      }
      clearCitiesError();
    }
  }, [state.errorCities, visibility.fetchGeografia, clearCitiesError]);

  useEffect(() => {
    if (state.errorSchools) {
      if (visibility.fetchGeografia) {
        toast({
          title: DASHBOARD_TEXTS.toasts.schoolsError,
          description: state.errorSchools,
          variant: "destructive",
        });
      }
      clearSchoolsError();
    }
  }, [state.errorSchools, visibility.fetchGeografia, clearSchoolsError]);

  useEffect(() => {
    if (
      visibility.fetchGeografia &&
      state.filters.state &&
      !state.isLoadingCities &&
      state.cities.length === 0
    ) {
      toast({
        title: DASHBOARD_TEXTS.toasts.citiesEmpty,
        variant: "info",
      });
    }
  }, [
    visibility.fetchGeografia,
    state.cities,
    state.isLoadingCities,
    state.filters.state,
  ]);

  useEffect(() => {
    if (
      visibility.fetchGeografia &&
      state.filters.city &&
      !state.isLoadingSchools &&
      state.schools.length === 0
    ) {
      toast({
        title: DASHBOARD_TEXTS.toasts.schoolsEmpty,
        variant: "info",
      });
    }
  }, [
    visibility.fetchGeografia,
    state.schools,
    state.isLoadingSchools,
    state.filters.city,
  ]);

  useEffect(() => {
    if (
      visibility.fetchGeografia &&
      !state.isLoading &&
      !state.estatisticas &&
      !state.error
    ) {
      toast({
        title: DASHBOARD_TEXTS.toasts.statsEmptyTitle,
        description: DASHBOARD_TEXTS.toasts.statsEmptyDescription,
        variant: "info",
      });
    }
  }, [
    visibility.fetchGeografia,
    state.estatisticas,
    state.isLoading,
    state.error,
  ]);

  const showEmptyPrivateNotice =
    !visibility.fetchGeografia &&
    !state.isLoading &&
    !state.estatisticas &&
    !state.error;

  return {
    showEmptyPrivateNotice,
    emptyPrivateMessage: DASHBOARD_TEXTS.emptyPrivate,
  };
}
