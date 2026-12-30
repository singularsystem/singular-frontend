import {
  CreateAlunoDTO,
  validateStudentForm,
  ValidateStudentFormOptions,
} from "../../model/entities/alunos/AlunoEntity";
import { IAlunoRepository } from "../../model/repositories/alunos/IAlunoRepository";
import { maskCPF, maskRG, maskSUSCard } from "@/lib/utils";

export interface AlunoFormState {
  formData: CreateAlunoDTO;
  fieldErrors: Record<string, string>;
  isLoading: boolean;
  error: string | null;
  isSuccess: boolean;
}

type Listener = (state: AlunoFormState) => void;

export class AlunoFormViewModel {
  private state: AlunoFormState = {
    formData: {
      fullName: "",
      sex: "",
      dateOfBirth: "",
      address: "",
      city: "",
      state: "",
      schoolName: "",
      schoolCity: "",
      schoolState: "",
      serie: "",
      nameOfPersonResponsible: "",
      maritalStatusParents: "",
      skinColor: "",
      schoolID: "",
      susCard: "",
      rg: "",
      cpf: "",
      typeOfDisability: [],
      typeOfDisorder: [],
    },
    isLoading: false,
    fieldErrors: {},
    error: null,
    isSuccess: false,
  };

  private listeners: Listener[] = [];

  constructor(private repository: IAlunoRepository) {}

  getState(): AlunoFormState {
    return { ...this.state };
  }

  subscribe(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l(this.getState()));
  }

  private updateState(partialState: Partial<AlunoFormState>) {
    this.state = { ...this.state, ...partialState };
    this.notify();
  }

  updateFormField<K extends keyof CreateAlunoDTO>(field: K, value: CreateAlunoDTO[K]) {
    let maskedValue: any = value;
    if (typeof value === "string") {
      if (field === "cpf") maskedValue = maskCPF(value);
      if (field === "rg") maskedValue = maskRG(value);
      if (field === "susCard") maskedValue = maskSUSCard(value);
    }

    const nextErrors = { ...this.state.fieldErrors };
    if (nextErrors[field as string]) {
      delete nextErrors[field as string];
    }

    this.updateState({
      formData: { ...this.state.formData, [field]: maskedValue },
      fieldErrors: nextErrors,
    });
  }

  async submit(options?: ValidateStudentFormOptions): Promise<boolean> {
    const fieldErrors = validateStudentForm(this.state.formData, options);
    if (Object.keys(fieldErrors).length > 0) {
      const firstError = Object.values(fieldErrors)[0];
      this.updateState({
        isLoading: false,
        fieldErrors,
        error: firstError,
        isSuccess: false,
      });
      return false;
    }

    this.updateState({ isLoading: true, error: null, fieldErrors: {}, isSuccess: false });
    try {
      const dataToSubmit: CreateAlunoDTO = {
        ...this.state.formData,
        cpf: (this.state.formData.cpf || "").trim(),
        rg: (this.state.formData.rg || "").trim(),
        susCard: (this.state.formData.susCard || "").trim(),
      };

      await this.repository.createAluno(dataToSubmit);
      this.updateState({ isLoading: false, isSuccess: true });
      return true;
    } catch (error) {
      this.updateState({
        isLoading: false,
        error: error instanceof Error ? error.message : "Erro ao cadastrar aluno",
      });
      return false;
    }
  }
}
