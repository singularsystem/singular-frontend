export interface StudentDocument {
  id: string;
  documentType: string;
  createdAt: string;
  localCreatedAt: string;
  updatedAt: string;
  localUpdatedAt: string;
  unifiedAt: string;
  localUnifiedAt: string;
}

export type DocumentType =
  | "RegularTeacherEvaluationDocument"
  | "RegularTeacherQuestionnaire"
  | "RegularTeacherScreening"
  | "PEI"
  | "PAEE"
  | "PortageGuide"
  | "Report"
  | "SocialWorkerReport"
  | "PsychologistReport"
  | "PsychopedagogueReport"
  | "PsychologistQuestionnaire"
  | "PsychopedagogueQuestionnaire"
  | "CARSQuestionnaire"
  | "MCHATQuestionnaire"
  | "CognitiveAssessment"
  | "SnapIVQuestionnaire"
  | "AdaptiveBehaviorScaleDI";

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  RegularTeacherEvaluationDocument: "Avaliação do Professor (Regular)",
  RegularTeacherQuestionnaire: "Questionário do Professor (Regular)",
  RegularTeacherScreening: "Triagem do Professor (Regular)",
  PEI: "PEI",
  PAEE: "PAEE",
  PortageGuide: "Guia Portage",
  Report: "Relatório Biopsicossocial",
  SocialWorkerReport: "Relatório - Serviço Social",
  PsychologistReport: "Relatório - Psicólogo(a)",
  PsychopedagogueReport: "Relatório - Psicopedagogo(a)",
  PsychologistQuestionnaire: "Questionário - Psicólogo(a)",
  PsychopedagogueQuestionnaire: "Questionário - Psicopedagogo(a)",
  CARSQuestionnaire: "Questionário CARS",
  MCHATQuestionnaire: "Questionário M-CHAT",
  CognitiveAssessment: "Avaliação Cognitiva",
  SnapIVQuestionnaire: "Questionário SNAP-IV",
  AdaptiveBehaviorScaleDI: "Escala de Comportamento Adaptativo (DI)",
};

export function getDocumentTypeLabel(documentType?: string) {
  return (
    DOCUMENT_TYPE_LABEL[documentType as DocumentType] ??
    documentType ??
    "Documento"
  );
}

export const STUDENT_DISABILITY_OPTIONS = [
  "TEA (Transtorno do Espectro Autista)",
  "Deficiência Intelectual",
  "Deficiência Física",
  "Surdez",
  "Baixa Visão",
] as const;

export const STUDENT_DISORDER_OPTIONS = [
  "Dislexia",
  "Disgrafia",
  "Disortografia",
  "Discalculia",
  "Apraxia de Fala",
  "TDAH (Transtorno de Déficit de Atenção e Hiperatividade)",
] as const;

export interface AlunoEntity {
  id: string;
  nome: string;
  fullName: string;
  cpf: string;
  rg: string;
  susCard: string;
  dataNascimento: string;
  formattedDateOfBirth?: string;
  age?: number;
  sexo: string;
  sex: string;
  email: string;
  telefone: string;
  status: boolean;
  escolaId: string;
  schoolID: string;
  escolaNome?: string;
  schoolName?: string;
  cidade: string;
  city: string;
  uf: string;
  state: string;
  address: string;
  serie: string;
  nameOfPersonResponsible: string;
  maritalStatusParents: string;
  skinColor: string;
  schoolCity?: string;
  schoolState?: string;
  registrationType?: string;
  typeOfDisability?: string[];
  disabilities?: string[];
  disorders?: string[];
  
  // IDs de documentos relacionados (da interface Student original)
  reportID?: string;
  socialWorkerReportID?: string;
  psychologistReportID?: string;
  psychopedagogueReportID?: string;
  snapIVQuestionnaireID?: string;
  neuropsychopedagogicalQuestionnaireID?: string;
  mchatrQuestionnaireID?: string;
  mchatrQuestionnaireScore?: number;
  mchatrfQuestionnaireID?: string;
  carsChildhoodQuestionnaireID?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

export interface AlunoFilters {
  state?: string;
  city?: string;
  schoolID?: string;
  searchTerm?: string;
  serie?: string;
}

export interface CreateAlunoDTO {
  fullName: string;
  dateOfBirth: string;
  schoolName: string;
  schoolCity: string;
  schoolState: string;
  serie: string;
  sex: string;
  address: string;
  state: string;
  city: string;
  nameOfPersonResponsible: string;
  maritalStatusParents: string;
  skinColor: string;
  susCard?: string;
  rg?: string;
  cpf?: string;
  schoolID: string;
  typeOfDisability?: string[];
  typeOfDisorder?: string[];
}

export interface UpdateAlunoDTO extends CreateAlunoDTO {
  id: string;
}

export interface AlunoDocument {
  id: string;
  type: string;
  documentType: string; // Adicionado para compatibilidade
  date: string;
  localCreatedAt?: string; // Adicionado para compatibilidade
  status?: string;
  isSignable?: boolean;
  documentStatus?: string;
  isSigned?: boolean;
  isSignedByCurrentUser?: boolean;
  canCurrentUserSign?: boolean;
  signUrl?: string;
  documentToken?: string;
  signedAt?: string;
  localSignedAt?: string;
}

export interface AlunoAttachment {
  id: string;
  name: string;
  fileName?: string; // Adicionado para compatibilidade
  url: string;
  uploadDate: string;
  localCreatedAt?: string; // Adicionado para compatibilidade
  type?: string;
}

// Tipos para Importação (mantendo funcionalidade original)
export type LinhaImportacaoAluno = {
  fullName: string;
  sex: string;
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  schoolName: string;
  schoolCity: string;
  schoolState: string;
  serie: string;
  nameOfPersonResponsible: string;
  maritalStatusParents: string;
  skinColor: string;
  susCard: string | null;
  rg: string | null;
  cpf: string | null;
};

export type AlunoImportadoComSucesso = {
  rowNumber: number;
  fullName: string;
  schoolName: string;
};

export type AlunoImportadoComErro = {
  rowNumber: number;
  fullName: string;
  errors: string[];
  rowData: LinhaImportacaoAluno;
};

export type ResultadoImportacaoAlunos = {
  createdCount: number;
  failedCount: number;
  successfulStudents: AlunoImportadoComSucesso[];
  failedStudents: AlunoImportadoComErro[];
};

// Funções estáticas de validação (Task 1.1)
export function isValidCPF(cpf: string): boolean {
  if (!cpf) return false;
  const cleanCPF = cpf.replace(/[^\d]/g, "");
  if (cleanCPF.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

  let sum = 0;
  let remainder;

  for (let i = 1; i <= 9; i++) {
    sum += parseInt(cleanCPF.substring(i - 1, i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.substring(9, 10))) return false;

  sum = 0;
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(cleanCPF.substring(i - 1, i)) * (12 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleanCPF.substring(10, 11))) return false;

  return true;
}

export function isValidSUSCard(sus: string): boolean {
  if (!sus) return false;
  const digits = sus.replace(/\D/g, "");
  if (digits.length !== 15) return false;

  const first = digits[0];
  if (first === "1" || first === "2") {
    const pis = digits.substring(0, 11);
    let sum = 0;
    for (let i = 0; i < 11; i++) {
      sum += parseInt(pis[i], 10) * (15 - i);
    }
    let remainder = sum % 11;
    let dv = 11 - remainder;
    if (dv === 11) dv = 0;

    let expected: string;
    if (dv === 10) {
      sum += 2;
      remainder = sum % 11;
      dv = 11 - remainder;
      expected = `${pis}001${dv}`;
    } else {
      expected = `${pis}000${dv}`;
    }
    return digits === expected;
  }

  if (first === "7" || first === "8" || first === "9") {
    let sum = 0;
    for (let i = 0; i < 15; i++) {
      sum += parseInt(digits[i], 10) * (15 - i);
    }
    return sum % 11 === 0;
  }

  return false;
}

export function getTodayLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function validateBirthDate(dateStr: string): string | null {
  if (!dateStr || !dateStr.trim()) return "Data de nascimento é obrigatória.";

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  let date: Date;
  if (match) {
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);
    date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return "Data de nascimento inválida.";
    }
  } else {
    date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Data de nascimento inválida.";
    date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date > today) return "A data de nascimento não pode estar no futuro.";

  const minDate = new Date(1900, 0, 1);
  if (date < minDate) return "Data de nascimento inválida.";

  return null;
}

export interface ValidateStudentFormOptions {
  requireAllFields?: boolean;
  requireSchool?: boolean;
}

export function validateStudentForm(
  formData: Partial<CreateAlunoDTO>,
  options?: ValidateStudentFormOptions,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (options?.requireAllFields) {
    const fullName = (formData.fullName || "").trim();
    if (!fullName) {
      errors.fullName = "Nome completo é obrigatório.";
    } else if (fullName.length < 3) {
      errors.fullName = "Nome completo deve ter pelo menos 3 caracteres.";
    }

    if (!(formData.sex || "").trim()) {
      errors.sex = "Sexo é obrigatório.";
    }

    if (!(formData.nameOfPersonResponsible || "").trim()) {
      errors.nameOfPersonResponsible = "Nome dos pais ou responsáveis é obrigatório.";
    }

    if (!(formData.state || "").trim()) {
      errors.state = "Estado de residência é obrigatório.";
    }

    if (!(formData.city || "").trim()) {
      errors.city = "Cidade de residência é obrigatória.";
    }

    if (!(formData.address || "").trim()) {
      errors.address = "Endereço completo é obrigatório.";
    }

    if (!(formData.skinColor || "").trim()) {
      errors.skinColor = "Cor da pele é obrigatória.";
    }

    if (!(formData.maritalStatusParents || "").trim()) {
      errors.maritalStatusParents = "Estado civil dos pais é obrigatório.";
    }

    if (!(formData.serie || "").trim()) {
      errors.serie = "Série é obrigatória.";
    }

    if (options.requireSchool) {
      if (!(formData.schoolState || "").trim()) {
        errors.schoolState = "Estado da escola é obrigatório.";
      }
      if (!(formData.schoolCity || "").trim()) {
        errors.schoolCity = "Município da escola é obrigatório.";
      }
      if (!(formData.schoolName || "").trim()) {
        errors.schoolName = "Unidade escolar é obrigatória.";
      }
    }
  }

  const birthDateError = validateBirthDate(formData.dateOfBirth || "");
  if (birthDateError) {
    errors.dateOfBirth = birthDateError;
  }

  const rawCpf = (formData.cpf || "").trim();
  if (rawCpf && !isValidCPF(rawCpf)) {
    errors.cpf = "CPF inválido. Informe um CPF válido com 11 dígitos ou deixe em branco.";
  }

  const rawSus = (formData.susCard || "").trim();
  if (rawSus && !isValidSUSCard(rawSus)) {
    errors.susCard = "Cartão SUS inválido. Informe um número válido com 15 dígitos ou deixe em branco.";
  }

  return errors;
}

