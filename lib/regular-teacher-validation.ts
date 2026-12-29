import { screeningSections } from "@/lib/constants";

export interface CompletenessResult {
  isComplete: boolean;
  answeredCount: number;
  totalRequired: number;
  missingFields: string[];
}

export const REQUIRED_QUESTIONNAIRE_FIELDS: { key: string; label: string }[] = [
  { key: "classroomDevelopment", label: "Desenvolvimento em sala de aula" },
  { key: "classroomBehavior", label: "Comportamento em sala de aula" },
  { key: "mainDifficulties", label: "Principais dificuldades" },
  { key: "learningCharacteristics", label: "Características de aprendizagem" },
  { key: "readingAndWritingDescription", label: "Leitura e escrita" },
  { key: "logicalMathematicalReasoningDescription", label: "Raciocínio lógico-matemático" },
  { key: "completesSchoolActivities", label: "Atividades escolares" },
  { key: "completesHomework", label: "Atividades de casa" },
  { key: "reactionToFrustration", label: "Reação quando contrariado" },
  { key: "inappropriateBehaviorDescription", label: "Comportamento inconveniente" },
  { key: "difficultyWorkingInGroup", label: "Trabalho em grupo" },
  { key: "difficultyOrganizingTasks", label: "Organização de tarefas" },
  { key: "peerAcceptance", label: "Aceitação pelos colegas" },
  { key: "developmentLevel", label: "Comparação com a turma" },
];

export const REQUIRED_SCREENING_FIELDS: { key: string; label: string }[] =
  screeningSections.flatMap((section) =>
    section.questions.map((q) => ({
      key: q.field,
      label: q.label,
    })),
  );

function isFilledValue(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower === "nenhum(a)" || lower === "nenhum" || lower === "none") return false;
  return true;
}

export function validateQuestionnaire(
  data: Record<string, any> | null | undefined,
): CompletenessResult {
  const totalRequired = REQUIRED_QUESTIONNAIRE_FIELDS.length;
  if (!data) {
    return {
      isComplete: false,
      answeredCount: 0,
      totalRequired,
      missingFields: REQUIRED_QUESTIONNAIRE_FIELDS.map((f) => f.key),
    };
  }

  const missingFields = REQUIRED_QUESTIONNAIRE_FIELDS.filter(
    (field) => !isFilledValue(data[field.key]),
  ).map((field) => field.key);

  return {
    isComplete: missingFields.length === 0,
    answeredCount: totalRequired - missingFields.length,
    totalRequired,
    missingFields,
  };
}

export function validateScreening(
  data: Record<string, any> | null | undefined,
): CompletenessResult {
  const totalRequired = REQUIRED_SCREENING_FIELDS.length;
  if (!data) {
    return {
      isComplete: false,
      answeredCount: 0,
      totalRequired,
      missingFields: REQUIRED_SCREENING_FIELDS.map((f) => f.key),
    };
  }

  const missingFields = REQUIRED_SCREENING_FIELDS.filter(
    (field) => !isFilledValue(data[field.key]),
  ).map((field) => field.key);

  return {
    isComplete: missingFields.length === 0,
    answeredCount: totalRequired - missingFields.length,
    totalRequired,
    missingFields,
  };
}

export interface CaseStudyCompletenessResult {
  isComplete: boolean;
  questionnaire: CompletenessResult;
  screening: CompletenessResult;
}

export function validateCaseStudy(
  evaluation:
    | {
        questionnaire?: Record<string, any> | null;
        screening?: Record<string, any> | null;
      }
    | null
    | undefined,
): CaseStudyCompletenessResult {
  const questionnaire = validateQuestionnaire(evaluation?.questionnaire);
  const screening = validateScreening(evaluation?.screening);
  return {
    isComplete: questionnaire.isComplete && screening.isComplete,
    questionnaire,
    screening,
  };
}
