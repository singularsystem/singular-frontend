import { useCallback, useEffect, useRef, useState } from "react";
import { PortageFormViewModel } from "../../../view-model/paee/PortageFormViewModel";
import { PortageRepositoryImpl } from "../../../infrastructure/paee/PortageRepositoryImpl";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import { useFetchStudent } from "@/hooks/useFetchStudents"; // Still use this internally to bridge the student fetch for now

export function usePortageForm(studentId: string) {
  const { secureFetch } = useSecureFetch();
  const secureFetchRef = useRef(secureFetch);
  useEffect(() => {
    secureFetchRef.current = secureFetch;
  }, [secureFetch]);

  const viewModelRef = useRef<PortageFormViewModel | null>(null);
  if (!viewModelRef.current) {
    const repository = new PortageRepositoryImpl((input, init) =>
      secureFetchRef.current(input, init),
    );
    viewModelRef.current = new PortageFormViewModel(repository);
  }
  const viewModel = viewModelRef.current;

  const [state, setState] = useState(viewModel.getState());
  
  // We fetch student using the existing hook, then feed it to the view model
  const { aluno, error: fetchError, loading: fetchLoading } = useFetchStudent(studentId);

  useEffect(() => {
    if (aluno) {
      viewModel.setStudentData(aluno);
    }
  }, [aluno, viewModel]);

  useEffect(() => {
    if (fetchError) {
      viewModel.setError(fetchError.message || "Erro ao buscar aluno");
    }
  }, [fetchError, viewModel]);

  useEffect(() => {
    const unsubscribe = viewModel.subscribe(setState);
    return unsubscribe;
  }, [viewModel]);

  const updateFormData = useCallback(
    (updates: any) => viewModel.updateFormData(updates),
    [viewModel],
  );
  const savePortage = useCallback(
    (userId: string, ageRangeOverride?: string) =>
      viewModel.savePortage(userId, ageRangeOverride),
    [viewModel],
  );

  return {
    ...state,
    fetchLoading,
    updateFormData,
    savePortage,
  };
}
