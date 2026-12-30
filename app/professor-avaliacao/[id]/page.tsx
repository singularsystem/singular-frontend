"use client";

import { ActionsBar } from "@/components/actions-bar";
import { PlanSignatureCard } from "@/components/assinatura-digital/plan-sign-card";
import { StudentPendingSignaturesNotice } from "@/components/assinatura-digital/student-pending-signatures-notice";
import { DetalhesEstudanteCard } from "@/components/estudante/detalhes-estudante-card";
import { ScreeningQuestionView } from "@/components/screening-question-view";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { isTeacher as hasTeacherRole } from "@/source/infrastructure/common/config/roles";
import { useBack } from "@/hooks/use-back";
import { useToast } from "@/hooks/use-toast";
import { usePdfDownload, usePdfPrint } from "@/hooks/useFetchPDFs";
import { useFetchTeacherEvaluationById } from "@/hooks/useFetchTeacherEvaluations";
import { usePlanStatus } from "@/source/view-model/plan";
import { screeningSections } from "@/lib/constants";
import { validateCaseStudy } from "@/lib/regular-teacher-validation";
import { EvaluationScreening } from "@/types/triagem";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegularTeacherEvaluation({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { openDocumentPdf, isPrinting } = usePdfPrint();
  const { downloadDocumentPdf, isGeneratingPDF } = usePdfDownload();
  const unwrappedParams = use(params);
  const { user, isLoading: authLoading } = useAuth();
  const { isReadOnly } = usePlanStatus();
  const id = unwrappedParams.id;
  const back = useBack("/professor-avaliacao");
  const {
    evaluation,
    error: fetchError,
    loading: fetchLoading,
  } = useFetchTeacherEvaluationById(id);

  useEffect(() => {
    if (!authLoading && user) {
      const userRoles = user.roles?.map((r) => r.toLowerCase()) || [];
      if (userRoles.includes("secretary")) {
        router.push("/acompanhamento-estudos-caso");
      }
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (fetchLoading) return;

    if (fetchError) {
      toast({
        title: "Erro ao buscar avaliação",
        description: fetchError.message || "Ocorreu um erro desconhecido.",
        variant: "destructive",
      });
    } else if (!evaluation) {
      toast({
        title: "Avaliação não foi encontrada",
        description: "Por favor, cadastre a avaliação!",
        variant: "info",
      });
    }
  }, [fetchError, fetchLoading, evaluation, toast]);

  const caseStudyCheck = validateCaseStudy(evaluation);
  const isCaseStudyComplete =
    caseStudyCheck.isComplete && evaluation?.isReadyToSign !== false;
  const missingQuestionnaireCount = caseStudyCheck.questionnaire.missingFields.length;
  const missingScreeningCount = caseStudyCheck.screening.missingFields.length;

  const canAssinar =
    !authLoading &&
    hasTeacherRole(user?.roles) &&
    user?.id === evaluation?.professional.id;

  const handleAssinar = () => {
    if (!isCaseStudyComplete) {
      toast({
        variant: "destructive",
        title: "Estudo de Caso incompleto",
        description:
          "Preencha todas as perguntas obrigatórias do Questionário e da Triagem antes de assinar.",
      });
      return;
    }

    if (evaluation?.signUrl && evaluation?.signUrl != "") {
      window.open(evaluation.signUrl, "_blank", "noopener,noreferrer");
    } else {
      console.warn("URL de assinatura não disponível");
      toast({
        variant: "destructive",
        title: "Erro ao gerar link para assinatura",
        description:
          "Não foi possível abrir o link de assinatura. Verifique se o documento está completo.",
      });
    }
  };

  if (evaluation == null) {
    return;
  }

  return (
    <main className="flex-1 p-3 sm:p-6 min-w-0">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 min-w-0">
          <Button variant="outline" size="icon" className="shrink-0" onClick={back}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-brand-navy break-words">
            Estudo de Caso
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {evaluation.questionnaire?.id && (
            <Button
              variant="outline"
              disabled={isReadOnly}
              title={
                isReadOnly
                  ? "Ação não permitida com assinatura em atraso ou vencida."
                  : undefined
              }
              onClick={() =>
                router.push(
                  `/professor-questionario/${evaluation.questionnaire.id}/editar`,
                )
              }
            >
              Editar Questionário
            </Button>
          )}
          {evaluation.screening?.id && (
            <Button
              variant="outline"
              disabled={isReadOnly}
              title={
                isReadOnly
                  ? "Ação não permitida com assinatura em atraso ou vencida."
                  : undefined
              }
              onClick={() =>
                router.push(
                  `/professor-triagem/${evaluation.screening.id}/editar`,
                )
              }
            >
              Editar Triagem
            </Button>
          )}
          <ActionsBar
            onPrint={(win) => {
              void openDocumentPdf(evaluation.id, win);
            }}
            onExportPDF={async () => {
              await downloadDocumentPdf(evaluation.id);
            }}
            isPrinting={isPrinting}
            isGeneratingPDF={isGeneratingPDF}
            isSigning={isLoading}
            canSign={canAssinar && !isReadOnly}
            isSigned={!!evaluation?.teacherSign}
            signDisabled={!isCaseStudyComplete || !evaluation?.signUrl}
            signDisabledReason={
              !isCaseStudyComplete
                ? "Preencha todas as perguntas obrigatórias do Questionário e da Triagem antes de assinar."
                : !evaluation?.signUrl
                  ? "Link de assinatura ainda não disponível."
                  : undefined
            }
            exportDisabled={!isCaseStudyComplete}
            exportDisabledReason="Complete o Questionário e a Triagem antes de imprimir ou exportar o Estudo de Caso."
            onSign={handleAssinar}
          />
        </div>
      </div>

      {!isCaseStudyComplete && (
        <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">
                  Estudo de Caso incompleto — impressão, exportação e assinatura bloqueadas
                </p>
                <p className="mt-1">
                  {missingQuestionnaireCount > 0 &&
                    `Faltam ${missingQuestionnaireCount} pergunta(s) obrigatória(s) no Questionário. `}
                  {missingScreeningCount > 0 &&
                    `Faltam ${missingScreeningCount} pergunta(s) obrigatória(s) na Triagem. `}
                  {missingQuestionnaireCount === 0 &&
                    missingScreeningCount === 0 &&
                    "Finalize e salve o Questionário e a Triagem para liberar a assinatura."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {evaluation.questionnaire?.id && missingQuestionnaireCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-400 bg-white text-amber-900 hover:bg-amber-100"
                  onClick={() =>
                    router.push(
                      `/professor-questionario/${evaluation.questionnaire.id}/editar`,
                    )
                  }
                >
                  Completar Questionário
                </Button>
              )}
              {evaluation.screening?.id && missingScreeningCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-400 bg-white text-amber-900 hover:bg-amber-100"
                  onClick={() =>
                    router.push(
                      `/professor-triagem/${evaluation.screening.id}/editar`,
                    )
                  }
                >
                  Completar Triagem
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
      <StudentPendingSignaturesNotice
        studentId={evaluation?.student?.id}
        currentDocumentId={evaluation?.id}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="md:col-span-2">
          <DetalhesEstudanteCard obj={evaluation} />
        </div>
        <PlanSignatureCard
          professionalName={evaluation?.professional.fullName}
          teacherSign={evaluation?.teacherSign}
          signedAt={evaluation?.signedAt}
          documentToken={evaluation?.documentToken}
          documentStatus={evaluation?.documentStatus}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Avaliação</CardTitle>
          <CardDescription></CardDescription>
        </CardHeader>
        <CardContent id="completo-content" className="space-y-4">
          <div>
            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  1. Como é o desenvolvimento do aluno na sala de aula?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.classroomDevelopment}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  2. Como é o comportamento do aluno na sala de aula?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.classroomBehavior}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  3. Quais as principais dificuldades apresentadas pelo aluno?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.mainDifficulties}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  4. Quais as suas características quanto à aprendizagem e
                  assimilação de conteúdos?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.learningCharacteristics}
                </p>
              </div>
            </div>
            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  5. Como você descreveria a leitura e escrita do aluno?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.readingAndWritingDescription}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  6. Como você descreveria o raciocínio lógico-matemático do
                  aluno?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {
                    evaluation?.questionnaire
                      .logicalMathematicalReasoningDescription
                  }
                </p>
              </div>
            </div>
            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  7. Faz as atividades escolares?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.completesSchoolActivities}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  8. Faz as atividades de casa?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.completesHomework}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  9. Como reage quando é contrariado?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.reactionToFrustration}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  10. O aluno é inconveniente? Em que circunstâncias demonstra
                  inconveniência? E como se manifesta?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.inappropriateBehaviorDescription}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  11. Tem dificuldade em trabalhar em grupo? Como se manifesta
                  essa dificuldade?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.difficultyWorkingInGroup}
                </p>
              </div>
            </div>
            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  12. Tem dificuldade em organizar suas tarefas e atividades
                  pessoais?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.difficultyOrganizingTasks}
                </p>
              </div>
            </div>
            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  13. Os colegas da turma o aceitam?
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.peerAcceptance}
                </p>
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  14. Em qual ou quais características o aluno se encaixa?
                </h4>
                <p>
                  Características selecionadas:{" "}
                  {evaluation?.questionnaire.behaviorTraits
                    .map((o) => o.behaviorTrait.toLowerCase())
                    .join(", ")}
                </p>
                {evaluation?.questionnaire.behaviorObservations !== null && (
                  <p>
                    Observações:{" "}
                    {evaluation?.questionnaire.behaviorObservations}
                  </p>
                )}
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  15. Comparado aos outros integrantes da turma o aluno é:
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  Nível de maturidade:{" "}
                  {evaluation?.questionnaire.developmentLevel.toLowerCase()}
                </p>

                {evaluation?.questionnaire.developmentObservations !== null && (
                  <p>
                    Observações:{" "}
                    {evaluation?.questionnaire.developmentObservations}
                  </p>
                )}
              </div>
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  16. Relate qualquer informação que não tenha sido abordada ou
                  que julgue importante.
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.questionnaire.additionalComments}
                </p>
              </div>
            </div>
          </div>
          <div>
            <div className="mb-10 px-10 text-justify space-y-6">
              {screeningSections.map((section) => (
                <div key={section.title} className="space-y-6">
                  <h3 className="text-xl font-semibold text-brand-navy border-b pb-2">
                    {section.title}
                  </h3>

                  <div className="grid gap-6">
                    {section.questions.map((q) => (
                      <ScreeningQuestionView
                        key={q.field}
                        label={q.label}
                        fieldName={q.field as keyof EvaluationScreening}
                        observationFieldName={
                          q.obs as keyof EvaluationScreening
                        }
                        type={q.type}
                        options={q.options}
                        data={evaluation?.screening!}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-10 px-10 text-justify">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold  mb-4">
                  18. Relate qualquer informação que não tenha sido abordada ou
                  que julgue importante.
                </h4>
                <p className="whitespace-pre-wrap break-words">
                  {evaluation?.screening?.additionalComments}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
