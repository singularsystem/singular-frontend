import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useEffect, useState } from "react";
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
  const [respostaSelecionada, setRespostaSelecionada] = useState<string | null>(null);
  const [skipResetOnFaixaChange, setSkipResetOnFaixaChange] = useState(false);
  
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
    const { faixaSelecionada: savedFaixa, currentIndex: savedIndex, responses: savedResponses } =
      availableDraft.payload;
    setSkipResetOnFaixaChange(true);
    setFaixaSelecionada(savedFaixa || "");
    updateFormData({ responses: savedResponses || {} });
    setCurrentIndex(typeof savedIndex === "number" ? savedIndex : 0);
    setOpenQuestions(true);
    toast({
      title: "Rascunho restaurado",
      description: `Retomando da pergunta ${(savedIndex ?? 0) + 1}.`,
    });
  };

  const handleResposta = (valor: string, categoria: string) => {
    const newResponses = {
      ...respostasAtuais,
      [currentIndex + 1]: {
        response: valor,
        category: categoria,
      },
    };

    updateFormData({ responses: newResponses });
    setRespostaSelecionada(valor);

    const nextIndex =
      autoAvancar && currentIndex < perguntas.length - 1
        ? currentIndex + 1
        : currentIndex;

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

    if (autoAvancar) {
      setTimeout(() => {
        if (currentIndex < perguntas.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        }
        if (currentIndex + 1 !== perguntas.length) setRespostaSelecionada(null);
      }, 600);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não carregado.",
        variant: "destructive",
      });
      return;
    }

    updateFormData({
      ageRange: getFaixaFromString(faixaSelecionada) ?? "",
    });

    // small timeout to ensure state is updated
    setTimeout(() => {
      savePortage(user.id);
    }, 0);
  };

  if (fetchLoading) {
    return (
      <main className="flex-1 p-6">
        <div>Carregando...</div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-3 sm:p-6 min-w-0">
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("0-1");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("1-2");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("2-3");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("3-4");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("4-5");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("5-6");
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
            className={`shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1`}
            onClick={() => {
              setOpenQuestions(true);
              setFaixaSelecionada("7-mais");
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
                if (answeredCount > 0) {
                  handleSaveDraft(false);
                  toast({
                    title: "Rascunho preservado",
                    description: "Suas respostas foram salvas neste dispositivo.",
                  });
                }
                setOpenQuestions(false);
                setRespostaSelecionada(null);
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
                    <CardTitle className="uppercase text-lg sm:text-xl font-semibold break-words">
                      {pergunta.category}
                    </CardTitle>
                    <CardDescription className="text-brand-navy font-medium">
                      Pergunta {currentIndex + 1} de{" "}
                      {portageData[faixaSelecionada].length}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-lg sm:text-2xl font-medium tracking-tight text-blue-900 break-words">
                      {pergunta.question}
                    </div>
                    <div className="mt-6 space-y-4">
                      <div
                        onClick={() =>
                          handleResposta("Ainda Não", pergunta.category)
                        }
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 hover:cursor-pointer transition-all duration-300 transform hover:-translate-y-1 ${
                          (respostaSelecionada ?? respostaAnterior) ===
                          "Ainda Não"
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
                        onClick={() =>
                          handleResposta("Com Mediação", pergunta.category)
                        }
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 hover:cursor-pointer transition-all duration-300 transform hover:-translate-y-1 ${
                          (respostaSelecionada ?? respostaAnterior) ===
                          "Com Mediação"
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
                        onClick={() =>
                          handleResposta("Sozinho", pergunta.category)
                        }
                        className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 hover:cursor-pointer transition-all duration-300 transform hover:-translate-y-1 ${
                          (respostaSelecionada ?? respostaAnterior) ===
                          "Sozinho"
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
                      onClick={() => setCurrentIndex((prev) => prev - 1)}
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
                      className={`px-4 py-2 text-sm font-medium bg-brand-navy text-white rounded-md hover:bg-brand-navy-light ${
                        currentIndex < perguntas.length - 1
                          ? "visible"
                          : "invisible"
                      }`}
                      onClick={() => {
                        setCurrentIndex((prev) => prev + 1);
                        setRespostaSelecionada(null);
                      }}
                      disabled={autoAvancar}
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
    </main>
  );
}
