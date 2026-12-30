import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { useBack } from "@/hooks/use-back";
import { useFormDraft } from "@/hooks/use-form-draft";
import { toast } from "@/hooks/use-toast";
import { formatDraftTime } from "@/lib/form-drafts";
import { portageData } from "@/lib/portage-data";
import { getFaixaEtariaStudent, getFaixaFromString } from "@/lib/utils";
import {
  Baby,
  Car,
  Check,
  GraduationCap,
  Hand,
  Handshake,
  Pause,
  Play,
  Puzzle,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePortageForm } from "../../hooks/paee/usePortageForm";

interface PortageCreateScreenProps {
  id: string; // studentId
}

export function PortageCreateScreen({ id }: PortageCreateScreenProps) {
  const router = useRouter();
  const { user } = useAuth();
  
  const [autoAvancar, setAutoAvancar] = useState(true);
  const [openQuestions, setOpenQuestions] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [faixaSelecionada, setFaixaSelecionada] = useState("");
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [skipResetOnFaixaChange, setSkipResetOnFaixaChange] = useState(false);
  const autoAdvanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
    setIsAdvancing(false);
  };

  useEffect(() => {
    return () => {
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current);
      }
    };
  }, []);
  
  const back = useBack("/paee");

  const {
    student: aluno,
    formData,
    updateFormData,
    savePortage,
    isSaving,
    error,
    saveSuccess,
    savedId,
    fetchLoading
  } = usePortageForm(id);

  useEffect(() => {
    if (error) {
      toast({
        title: "Erro",
        description: error,
        variant: "destructive",
      });
    }
  }, [error]);

  const respostasAtuais = (formData.responses as Record<number, { response: string; category: string }>) || {};
  const answeredCount = Object.keys(respostasAtuais).length;

  const responseCounts = useMemo(() => {
    const counts = { "Ainda Não": 0, "Com Mediação": 0, Sozinho: 0 };
    Object.values(respostasAtuais).forEach((item) => {
      if (item?.response in counts) {
        counts[item.response as keyof typeof counts] += 1;
      }
    });
    return counts;
  }, [respostasAtuais]);

  const {
    availableDraft,
    lastSavedAt,
    persistDraft,
    removeDraft,
  } = useFormDraft<{
    faixaSelecionada: string;
    currentIndex: number;
    responses: Record<number, { response: string; category: string }>;
  }>({
    type: "paee-portage",
    userId: user?.id,
    targetId: id,
    enabled: !!user?.id && !!id,
    hasUnsavedChanges: answeredCount > 0 && !saveSuccess,
  });

  useEffect(() => {
    if (saveSuccess && savedId) {
      removeDraft();
      toast({
        title: "Portage salvo",
        description: "Avaliação foi salva com sucesso!",
        variant: "success",
      });
      router.push(`/paee/novo/${savedId}/paee`);
    }
  }, [saveSuccess, savedId, router, removeDraft]);

  const faixa = getFaixaEtariaStudent(aluno?.dateOfBirth);

  useEffect(() => {
    if (skipResetOnFaixaChange) {
      setSkipResetOnFaixaChange(false);
      return;
    }
    setCurrentIndex(0);
  }, [faixaSelecionada]);

  const perguntas = portageData[faixaSelecionada] || [];
  const respostaAnterior = respostasAtuais[currentIndex + 1]?.response || null;

  const handleSaveDraft = (showToastMessage = true) => {
    if (!faixaSelecionada) return;
    const saved = persistDraft(
      {
        faixaSelecionada,
        currentIndex,
        responses: respostasAtuais,
      },
      {
        studentName: aluno?.fullName,
        subtitle: `Portage • ${faixaSelecionada === "7-mais" ? "7+ anos" : `${faixaSelecionada.replace("-", " a ")} anos`}`,
        answeredCount,
        totalCount: perguntas.length,
      },
    );
    if (saved && showToastMessage) {
      toast({
        title: "Rascunho salvo",
        description: "Você pode sair e continuar de onde parou a qualquer momento.",
        variant: "success",
      });
    }
  };

  const handleRestoreDraft = () => {
    if (!availableDraft?.payload) return;
    clearAutoAdvance();
    const { faixaSelecionada: savedFaixa, currentIndex: savedIndex, responses: savedResponses } =
      availableDraft.payload;
    const targetQuestions = portageData[savedFaixa || ""] || [];
    const safeIndex =
      typeof savedIndex === "number"
        ? Math.min(Math.max(0, savedIndex), Math.max(0, targetQuestions.length - 1))
        : 0;
    setSkipResetOnFaixaChange(true);
    setFaixaSelecionada(savedFaixa || "");
    updateFormData({ responses: savedResponses || {} });
    setCurrentIndex(safeIndex);
    setOpenQuestions(true);
    toast({
      title: "Rascunho restaurado",
      description: `Retomando da pergunta ${safeIndex + 1}.`,
    });
  };

  const handleSelectAgeRange = (ageRangeKey: string) => {
    clearAutoAdvance();
    setSkipResetOnFaixaChange(true);
    setFaixaSelecionada(ageRangeKey);
    updateFormData({
      ageRange: getFaixaFromString(ageRangeKey) ?? "",
      responses: {},
    });
    setCurrentIndex(0);
    setOpenQuestions(true);
  };

  const handleResposta = (valor: string, categoria: string) => {
    if (isAdvancing) return;

    const newResponses = {
      ...respostasAtuais,
      [currentIndex + 1]: {
        response: valor,
        category: categoria,
      },
    };

    updateFormData({ responses: newResponses });

    const maxIndex = Math.max(0, perguntas.length - 1);
    const shouldAdvance = autoAvancar && currentIndex < maxIndex;
    const nextIndex = shouldAdvance ? currentIndex + 1 : currentIndex;

    persistDraft(
      {
        faixaSelecionada,
        currentIndex: nextIndex,
        responses: newResponses,
      },
      {
        studentName: aluno?.fullName,
        subtitle: `Portage • ${faixaSelecionada === "7-mais" ? "7+ anos" : `${faixaSelecionada.replace("-", " a ")} anos`}`,
        answeredCount: Object.keys(newResponses).length,
        totalCount: perguntas.length,
      },
    );

    if (shouldAdvance) {
      setIsAdvancing(true);
      autoAdvanceTimeoutRef.current = setTimeout(() => {
        autoAdvanceTimeoutRef.current = null;
        setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
        setIsAdvancing(false);
      }, 600);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAutoAdvance();

    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não carregado.",
        variant: "destructive",
      });
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmSave = () => {
    if (!user || isSaving) return;
    setShowConfirmDialog(false);
    const ageRangeLabel = getFaixaFromString(faixaSelecionada) ?? "";
    updateFormData({ ageRange: ageRangeLabel });
    void savePortage(user.id, ageRangeLabel);
  };

  if (fetchLoading) {
    return (
      <div className="flex-1 p-6">
        <div>Carregando...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-3 sm:p-6 min-w-0">
      <div className={`${openQuestions ? "hidden" : "block"}`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={back}>
              Voltar
            </Button>
          </div>
        </div>
        {availableDraft && (
          <div className="max-w-[80rem] mx-auto mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Rascunho encontrado</p>
              <p>
                {availableDraft.subtitle || "Avaliação Portage"} •{" "}
                {availableDraft.answeredCount ?? 0} de {availableDraft.totalCount ?? "?"} respondidas
                {availableDraft.updatedAt && ` • salvo às ${formatDraftTime(availableDraft.updatedAt)}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                className="bg-brand-navy hover:bg-blue-800 text-white"
                onClick={handleRestoreDraft}
              >
                Continuar de onde parei
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1 border-amber-400 text-amber-900 hover:bg-amber-100"
                onClick={removeDraft}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Descartar rascunho
              </Button>
            </div>
          </div>
        )}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-[80rem] mx-auto mt-6 sm:mt-12 transition-opacity duration-300`}
        >
          <Card
            key="0-1"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("0-1")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("0-1");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <Baby className="h-16 w-16 border bg-blue-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>0 a 1 ano</CardTitle>
              <CardDescription className="text-base text-center">
                Desenvolvimento inicial e marcos básicos
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["0-1"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="1-2"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("1-2")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("1-2");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <Car className="h-16 w-16 border bg-green-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>1 a 2 anos</CardTitle>
              <CardDescription className="text-base text-center">
                Primeiros passos e comunicação
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["1-2"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="2-3"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("2-3")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("2-3");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <Handshake className="h-16 w-16 border bg-yellow-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>2 a 3 anos</CardTitle>
              <CardDescription className="text-base text-center">
                Autonomia e socialização inicial
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["2-3"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="3-4"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("3-4")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("3-4");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <Users className="h-16 w-16 border bg-purple-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>3 a 4 anos</CardTitle>
              <CardDescription className="text-base text-center">
                Desenvolvimento motor e cognitivo
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["3-4"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="4-5"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("4-5")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("4-5");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <Puzzle className="h-16 w-16 border bg-red-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>4 a 5 anos</CardTitle>
              <CardDescription className="text-base text-center">
                Habilidades complexas e preparação escolar
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["4-5"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="5-6"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("5-6")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("5-6");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <GraduationCap className="h-16 w-16 border bg-blue-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>5 a 6 anos</CardTitle>
              <CardDescription className="text-base text-center">
                Prontidão escolar e habilidades avançadas
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["5-6"].length} avaliações
              </span>
            </CardContent>
          </Card>
          <Card
            key="7-mais"
            role="button"
            tabIndex={0}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => handleSelectAgeRange("7-mais")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelectAgeRange("7-mais");
              }
            }}
          >
            <CardHeader className="flex flex-col items-center">
              <GraduationCap className="h-16 w-16 border bg-blue-500 text-white rounded-full p-4 mb-4" />
              <CardTitle>7+ anos</CardTitle>
              <CardDescription className="text-base text-center">
                Prontidão escolar e habilidades avançadas
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center mt-2">
              <span className="inline-block py-1 px-4 sm:px-6 border rounded-2xl bg-gray-200 text-sm whitespace-nowrap">
                {portageData["7-mais"].length} avaliações
              </span>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className={`${openQuestions ? "block" : "hidden"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                clearAutoAdvance();
                if (answeredCount > 0) {
                  handleSaveDraft(false);
                  toast({
                    title: "Rascunho preservado",
                    description: "Suas respostas foram salvas neste dispositivo.",
                  });
                }
                setOpenQuestions(false);
              }}
            >
              Voltar
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lastSavedAt && (
              <span className="text-xs text-muted-foreground">
                Rascunho salvo às {formatDraftTime(lastSavedAt)}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => handleSaveDraft(true)}
            >
              <Save className="w-4 h-4" />
              Salvar rascunho
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-center">
          {faixaSelecionada &&
            portageData[faixaSelecionada] &&
            (() => {
              const perguntas = portageData[faixaSelecionada];
              const pergunta = perguntas[currentIndex];

              if (!pergunta) return null;

              return (
                <Card className="w-full max-w-[850px]" key={currentIndex}>
                  <CardHeader className="text-brand-navy">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <CardTitle className="uppercase text-lg sm:text-xl font-semibold break-words">
                          {pergunta.category}
                        </CardTitle>
                        <CardDescription className="text-brand-navy font-medium">
                          Pergunta {currentIndex + 1} de{" "}
                          {portageData[faixaSelecionada].length}
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                          Ainda não: {responseCounts["Ainda Não"]}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-800 border border-yellow-200">
                          Com mediação: {responseCounts["Com Mediação"]}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                          Sozinho: {responseCounts.Sozinho}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="min-h-[7.5rem] sm:min-h-[8.5rem] flex items-center text-lg sm:text-2xl font-medium tracking-tight text-blue-900 break-words">
                      {pergunta.question}
                    </div>
                    <div className="mt-6 space-y-4">
                      <div
                        role="button"
                        tabIndex={isAdvancing ? -1 : 0}
                        aria-pressed={respostaAnterior === "Ainda Não"}
                        onClick={() =>
                          handleResposta("Ainda Não", pergunta.category)
                        }
                        onKeyDown={(e) => {
                          if (!isAdvancing && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            handleResposta("Ainda Não", pergunta.category);
                          }
                        }}
                        aria-disabled={isAdvancing}
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isAdvancing
                            ? "opacity-75 pointer-events-none"
                            : "hover:cursor-pointer transform hover:-translate-y-1"
                        } ${
                          respostaAnterior === "Ainda Não"
                            ? `bg-red-50 border-red-400`
                            : "border-gray-200 hover:border-red-400"
                        }`}
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-red-500 rounded-full flex items-center justify-center">
                          <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base sm:text-lg text-gray-700 uppercase">
                            Ainda não
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">
                            A criança ainda não demonstra esta habilidade
                          </p>
                        </div>
                      </div>
                      <div
                        role="button"
                        tabIndex={isAdvancing ? -1 : 0}
                        aria-pressed={respostaAnterior === "Com Mediação"}
                        onClick={() =>
                          handleResposta("Com Mediação", pergunta.category)
                        }
                        onKeyDown={(e) => {
                          if (!isAdvancing && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            handleResposta("Com Mediação", pergunta.category);
                          }
                        }}
                        aria-disabled={isAdvancing}
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isAdvancing
                            ? "opacity-75 pointer-events-none"
                            : "hover:cursor-pointer transform hover:-translate-y-1"
                        } ${
                          respostaAnterior === "Com Mediação"
                            ? `bg-yellow-50 border-yellow-400`
                            : "border-gray-200 hover:border-yellow-400"
                        }`}
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-yellow-500 rounded-full flex items-center justify-center">
                          <Hand className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base sm:text-lg text-gray-700 uppercase">
                            Sim, com mediação
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">
                            A criança demonstra a habilidade com ajuda
                          </p>
                        </div>
                      </div>
                      <div
                        role="button"
                        tabIndex={isAdvancing ? -1 : 0}
                        aria-pressed={respostaAnterior === "Sozinho"}
                        onClick={() =>
                          handleResposta("Sozinho", pergunta.category)
                        }
                        onKeyDown={(e) => {
                          if (!isAdvancing && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            handleResposta("Sozinho", pergunta.category);
                          }
                        }}
                        aria-disabled={isAdvancing}
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isAdvancing
                            ? "opacity-75 pointer-events-none"
                            : "hover:cursor-pointer transform hover:-translate-y-1"
                        } ${
                          respostaAnterior === "Sozinho"
                            ? `bg-green-50 border-green-400`
                            : "border-gray-200 hover:border-green-400"
                        }`}
                      >
                        <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base sm:text-lg text-gray-700 uppercase">
                            Sim, sozinho
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">
                            A criança demonstra a habilidade independentemente
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-wrap justify-between items-center gap-2 sm:gap-3">
                    <button
                      className={`px-4 py-2 text-sm font-medium bg-gray-200 rounded-md hover:bg-gray-300 ${
                        currentIndex > 0 ? "visible" : "invisible"
                      }`}
                      onClick={() => {
                        clearAutoAdvance();
                        setCurrentIndex((prev) => Math.max(0, prev - 1));
                      }}
                    >
                      Anterior
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoAvancar((prev) => !prev)}
                      className={`flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium border rounded-md hover:bg-gray-100 ${
                        currentIndex < perguntas.length - 1
                          ? "visible"
                          : "invisible"
                      }`}
                    >
                      {autoAvancar ? (
                        <>
                          <Pause className="w-4 h-4" /> Pausar Autoavanço
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" /> Ativar Autoavanço
                        </>
                      )}
                    </button>

                    <button
                      className={`px-4 py-2 text-sm font-medium bg-brand-navy text-white rounded-md hover:bg-brand-navy-light disabled:opacity-50 disabled:cursor-not-allowed ${
                        currentIndex < perguntas.length - 1
                          ? "visible"
                          : "invisible"
                      }`}
                      onClick={() => {
                        clearAutoAdvance();
                        setCurrentIndex((prev) =>
                          Math.min(prev + 1, Math.max(0, perguntas.length - 1)),
                        );
                      }}
                      disabled={autoAvancar && !respostaAnterior}
                    >
                      Próxima
                    </button>

                    <button
                      disabled={isSaving}
                      className={`px-4 py-2 text-sm font-medium bg-brand-navy text-white rounded-md hover:bg-brand-navy-light ${
                        currentIndex === perguntas.length - 1
                          ? "block"
                          : "hidden"
                      }`}
                      onClick={handleSubmit}
                    >
                      {isSaving ? "Salvando..." : "Finalizar Avaliação"}
                    </button>
                  </CardFooter>
                </Card>
              );
            })()}
        </div>
      </div>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar resumo da avaliação Portage</DialogTitle>
            <DialogDescription>
              Confira a contagem das respostas antes de salvar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-sm">
            <div className="flex items-center justify-between rounded-md bg-red-50 border border-red-200 px-3 py-2">
              <span className="text-red-800 font-medium">Ainda não</span>
              <span className="text-lg font-bold text-red-700">
                {responseCounts["Ainda Não"]}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-yellow-50 border border-yellow-200 px-3 py-2">
              <span className="text-yellow-900 font-medium">Sim, com mediação</span>
              <span className="text-lg font-bold text-yellow-700">
                {responseCounts["Com Mediação"]}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-green-50 border border-green-200 px-3 py-2">
              <span className="text-green-800 font-medium">Sim, sozinho</span>
              <span className="text-lg font-bold text-green-700">
                {responseCounts.Sozinho}
              </span>
            </div>
            <div className="flex items-center justify-between border-t pt-2 text-muted-foreground">
              <span>Total respondidas</span>
              <span className="font-semibold text-foreground">
                {answeredCount} de {perguntas.length}
              </span>
            </div>
            {answeredCount < perguntas.length && (
              <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
                Atenção: {perguntas.length - answeredCount}{" "}
                {perguntas.length - answeredCount === 1
                  ? "pergunta ainda está sem resposta."
                  : "perguntas ainda estão sem resposta."}
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={isSaving}
            >
              Voltar e revisar
            </Button>
            <Button
              type="button"
              className="bg-brand-navy hover:bg-blue-800 text-white"
              onClick={handleConfirmSave}
              disabled={isSaving || answeredCount === 0}
            >
              {isSaving ? "Salvando..." : "Confirmar e salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
