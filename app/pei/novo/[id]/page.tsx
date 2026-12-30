"use client";
export const dynamic = "force-dynamic";
import { QuestionCard } from "@/components/pei/card-question";
import { PEICardSerie } from "@/components/pei/card-serie";
import { PEICardSubject } from "@/components/pei/card-subject";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { useBack } from "@/hooks/use-back";
import { useFormDraft } from "@/hooks/use-form-draft";
import { toast } from "@/hooks/use-toast";
import { formatDraftTime } from "@/lib/form-drafts";
import {
  useAddSubjectToPEI,
  useCreatePEI,
  useFetchPEIByID,
} from "@/hooks/useFetchPEI";
import { useFetchStudent } from "@/hooks/useFetchStudents";
import { portageData } from "@/lib/portage-data";
import {
  CreatePEIApiPayload,
  disciplinasDisponiveis,
  formatBnccCode,
  mapCurrentSubjectPayload,
  ORDEM_SERIES,
  PEIAnswerMap,
  PEIAnswerValue,
  PEIQuestionStep,
} from "@/types/pei";
import {
  Baby,
  Book,
  Car,
  Calculator,
  Clock,
  Globe,
  Handshake,
  MapPin,
  Microscope,
  Puzzle,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";

type SerieKey = string;

type SearchParams = { mode?: string };

function isFundamentalSerieKey(
  serie: string,
): serie is keyof typeof disciplinasDisponiveis {
  return Object.prototype.hasOwnProperty.call(disciplinasDisponiveis, serie);
}

function getFaixaEducacaoInfantilLabel(
  faixa: "0-1" | "1-2" | "2-3" | "3-4" | "4-5",
) {
  switch (faixa) {
    case "0-1":
      return "0 a 1 ano";
    case "1-2":
      return "1 a 2 anos";
    case "2-3":
      return "2 a 3 anos";
    case "3-4":
      return "3 a 4 anos";
    case "4-5":
      return "4 a 5 anos";
  }
}

export default function NovoPEI({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [autoAvancar, setAutoAvancar] = useState(true);
  const [isAdvancing, setIsAdvancing] = useState(false);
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
  const [openQuestions, setOpenQuestions] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [openEducacaoInfantil, setOpenEducacaoInfantil] = useState(false);
  const [faixaEducacaoInfantil, setFaixaEducacaoInfantil] = useState<
    "0-1" | "1-2" | "2-3" | "3-4" | "4-5" | null
  >(null);
  const [serieSelecionada, setSerieSelecionada] = useState<SerieKey | null>(
    null,
  );
  const [disciplinaSelecionada, setDisciplinaSelecionada] = useState<
    string | null
  >(null);
  const [openSubjects, setOpenSubjects] = useState(false);
  const [respostas, setRespostas] = useState<PEIAnswerMap>({});
  const [respostaSelecionada, setRespostaSelecionada] =
    useState<PEIAnswerValue | null>(null);
  const [restoringDraft, setRestoringDraft] = useState(false);
  const back = useBack("/pei");
  const unwrappedParams = use(params);
  const unwrappedSearchParams = use(
    searchParams ?? Promise.resolve<SearchParams>({}),
  );
  const id = unwrappedParams.id;
  const mode = unwrappedSearchParams.mode;
  const isAddSubjectMode = mode === "add-subject";
  const { createPEI, loading: loadingPEI } = useCreatePEI();
  const { plano: peiExistente } = useFetchPEIByID(id, {
    enabled: isAddSubjectMode,
  });
  const { addSubjectToPEI, loading: addingSubject } = useAddSubjectToPEI({
    enabled: isAddSubjectMode,
  });
  const studentIdToFetch = isAddSubjectMode
    ? (peiExistente?.student.id ?? "")
    : id;
  const {
    aluno,
    error: fetchError,
    loading: fetchLoading,
  } = useFetchStudent(studentIdToFetch);

  useEffect(() => {
    if (fetchLoading) return;

    if (fetchError) {
      toast({
        title: "Erro ao buscar aluno",
        description: fetchError.message || "Ocorreu um erro desconhecido.",
        variant: "destructive",
      });
    }
  }, [fetchError, fetchLoading, aluno, toast]);

  useEffect(() => {
    if (!isAddSubjectMode) return;
    if (!peiExistente) return;

    const serie = peiExistente.serie as SerieKey;

    setSerieSelecionada((prev) => (prev === serie ? prev : serie));
    if (serie === "Educação Infantil") {
      setOpenEducacaoInfantil(true);
      setOpenSubjects(false);
    } else {
      setOpenEducacaoInfantil(false);
      setOpenSubjects(true);
    }
  }, [isAddSubjectMode, peiExistente?.serie]);

  const subjectsJaAdicionados = useMemo(() => {
    if (!peiExistente) return new Set<string>();
    return new Set(peiExistente.subjects.map((s) => s.subject));
  }, [peiExistente]);

  const SERIES_CATALOG = ORDEM_SERIES.map((label, index) => {
    const isHighSchool = label.includes("Ensino Médio");
    const emYear = isHighSchool ? label.match(/^(\d+)/)?.[1] : null;

    return {
      key: (index + 1).toString(),
      title: label,
      description: isHighSchool ? "Ensino Médio" : "Ensino Fundamental",
      circleText: isHighSchool && emYear ? `${emYear}ª EM` : (index + 1).toString(),
    };
  });

  const SUBJECT_UI: Record<
    string,
    { icon: any; iconClassName: string; title: string }
  > = {
    "Língua Portuguesa": {
      title: "Língua Portuguesa",
      icon: Book,
      iconClassName: "bg-blue-500/10 text-blue-600 border-blue-200",
    },
    Matemática: {
      title: "Matemática",
      icon: Calculator,
      iconClassName: "bg-purple-500/10 text-purple-600 border-purple-200",
    },
    Ciências: {
      title: "Ciências",
      icon: Microscope,
      iconClassName: "bg-orange-500/10 text-orange-600 border-orange-200",
    },
    História: {
      title: "História",
      icon: Clock,
      iconClassName: "bg-amber-500/10 text-amber-600 border-amber-200",
    },
    Geografia: {
      title: "Geografia",
      icon: MapPin,
      iconClassName: "bg-green-500/10 text-green-600 border-green-200",
    },
    Inglês: {
      title: "Inglês",
      icon: Globe,
      iconClassName: "bg-red-500/10 text-red-600 border-red-200",
    },
  };

  const disciplinasDaSerie = serieSelecionada
    ? isFundamentalSerieKey(serieSelecionada)
      ? Object.keys(disciplinasDisponiveis[serieSelecionada] ?? {})
      : []
    : [];

  const perguntasSelecionadas: PEIQuestionStep[] = useMemo(() => {
    if (faixaEducacaoInfantil) {
      const questions = portageData[faixaEducacaoInfantil] ?? [];
      const faixaLabel = getFaixaEducacaoInfantilLabel(faixaEducacaoInfantil);

      return questions.map((q, idx) => ({
        id: `EI-${faixaEducacaoInfantil}-${idx + 1}`,
        tipo: q.category,
        pergunta: q.question,
        disciplina: `Educação Infantil (${faixaLabel})`,
      }));
    }

    if (!serieSelecionada || !disciplinaSelecionada) return [];
    if (!isFundamentalSerieKey(serieSelecionada)) return [];

    const porSerie = disciplinasDisponiveis[serieSelecionada];
    const questions =
      porSerie[disciplinaSelecionada as keyof typeof porSerie] ?? [];

    return questions.map((q) => ({
      id: q.id,
      tipo: q.tipo,
      pergunta: q.pergunta,
      disciplina: disciplinaSelecionada,
    }));
  }, [faixaEducacaoInfantil, serieSelecionada, disciplinaSelecionada]);

  const perguntas = perguntasSelecionadas;

  const perguntaAtual = perguntas[currentIndex];
  const respostaAnterior = perguntaAtual
    ? (respostas[perguntaAtual.id]?.response ?? null)
    : null;

  const answeredCount = Object.keys(respostas).length;
  const draftTargetId = isAddSubjectMode ? `add-${id}` : id;
  const {
    availableDraft,
    lastSavedAt,
    persistDraft,
    removeDraft,
  } = useFormDraft<{
    serieSelecionada: SerieKey | null;
    disciplinaSelecionada: string | null;
    faixaEducacaoInfantil: "0-1" | "1-2" | "2-3" | "3-4" | "4-5" | null;
    currentIndex: number;
    respostas: PEIAnswerMap;
    mode?: string;
  }>({
    type: "pei",
    userId: user?.id,
    targetId: draftTargetId,
    enabled: !!user?.id && !!id,
    hasUnsavedChanges: answeredCount > 0 && !loading,
  });

  const handleSaveDraft = (
    showToastMessage = true,
    overrideRespostas?: PEIAnswerMap,
    overrideIndex?: number,
  ) => {
    const dataToSave = overrideRespostas ?? respostas;
    const indexToSave = overrideIndex ?? currentIndex;
    const count = Object.keys(dataToSave).length;
    if (!serieSelecionada || !disciplinaSelecionada) return;
    const saved = persistDraft(
      {
        serieSelecionada,
        disciplinaSelecionada,
        faixaEducacaoInfantil,
        currentIndex: indexToSave,
        respostas: dataToSave,
        mode,
      },
      {
        studentName: aluno?.fullName,
        subtitle: `PEI • ${disciplinaSelecionada}${faixaEducacaoInfantil ? ` (${getFaixaEducacaoInfantilLabel(faixaEducacaoInfantil)})` : ` • ${serieSelecionada}`}`,
        answeredCount: count,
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
    const p = availableDraft.payload;
    setRestoringDraft(true);
    setSerieSelecionada(p.serieSelecionada);
    setDisciplinaSelecionada(p.disciplinaSelecionada);
    setFaixaEducacaoInfantil(p.faixaEducacaoInfantil);
    setOpenEducacaoInfantil(false);
    setOpenSubjects(false);
    setRespostas(p.respostas || {});
    setCurrentIndex(typeof p.currentIndex === "number" ? p.currentIndex : 0);
    setOpenQuestions(true);
    toast({
      title: "Rascunho restaurado",
      description: `Retomando da pergunta ${(p.currentIndex ?? 0) + 1}.`,
    });
  };

  const handleResposta = (valor: PEIAnswerValue) => {
    if (!perguntaAtual || isAdvancing) return;

    const category = `${perguntaAtual.disciplina} • ${perguntaAtual.tipo}`;

    const nextRespostas: PEIAnswerMap = {
      ...respostas,
      [perguntaAtual.id]: {
        response: valor,
        category,
        disciplina: perguntaAtual.disciplina,
        tipo: perguntaAtual.tipo,
      },
    };

    setRespostas(nextRespostas);
    setRespostaSelecionada(valor);

    const maxIndex = Math.max(0, perguntas.length - 1);
    const shouldAdvance = autoAvancar && currentIndex < maxIndex;
    const nextIndex = shouldAdvance ? currentIndex + 1 : currentIndex;

    handleSaveDraft(false, nextRespostas, nextIndex);

    if (shouldAdvance) {
      setIsAdvancing(true);
      autoAdvanceTimeoutRef.current = setTimeout(() => {
        autoAdvanceTimeoutRef.current = null;
        setRespostaSelecionada(null);
        setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
        setIsAdvancing(false);
      }, 600);
    }
  };

  const onPrev = () => {
    clearAutoAdvance();
    setCurrentIndex((p) => Math.max(0, p - 1));
    setRespostaSelecionada(null);
  };

  const onNext = () => {
    clearAutoAdvance();
    setCurrentIndex((p) => Math.min(Math.max(0, perguntas.length - 1), p + 1));
    setRespostaSelecionada(null);
  };

  useEffect(() => {
    if (!serieSelecionada) return;
    if (restoringDraft) {
      setRestoringDraft(false);
      return;
    }

    if (isAddSubjectMode) return;
    if (faixaEducacaoInfantil) return;

    setDisciplinaSelecionada(null);
    setOpenQuestions(false);
    setCurrentIndex(0);
    setRespostas({});
    setRespostaSelecionada(null);
  }, [serieSelecionada, isAddSubjectMode, faixaEducacaoInfantil]);

  const resetQuestions = () => {
    clearAutoAdvance();
    if (answeredCount > 0) {
      handleSaveDraft(false);
      toast({
        title: "Rascunho preservado",
        description: "Suas respostas foram salvas neste dispositivo.",
      });
    }
    setOpenQuestions(false);
    setDisciplinaSelecionada(null);
    setCurrentIndex(0);
    setRespostaSelecionada(null);

    if (faixaEducacaoInfantil) {
      setFaixaEducacaoInfantil(null);
      setOpenEducacaoInfantil(true);
    } else {
      setOpenSubjects(true);
    }
  };

  const handleBack = () => {
    if (openQuestions) {
      resetQuestions();
      return;
    }

    if (openEducacaoInfantil) {
      setOpenEducacaoInfantil(false);
      setFaixaEducacaoInfantil(null);
      setSerieSelecionada(null);
      setDisciplinaSelecionada(null);
      return;
    }

    if (openSubjects) {
      if (isAddSubjectMode) {
        router.push(`/pei/${id}`);
        return;
      }

      setOpenSubjects(false);
      setSerieSelecionada(null);
      setDisciplinaSelecionada(null);
      return;
    }

    if (isAddSubjectMode) {
      router.push(`/pei/${id}`);
      return;
    }

    back();
  };

  const handleSubmit = async () => {
    setLoading(true);

    if (!aluno || !user || !serieSelecionada || !disciplinaSelecionada) {
      toast({
        title: "Erro",
        description: "Usuário/aluno/série/disciplina não carregado(s).",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const subjectPayload = mapCurrentSubjectPayload(
        disciplinaSelecionada,
        respostas,
      );

      if (isAddSubjectMode) {
        await addSubjectToPEI(id, subjectPayload);
        removeDraft();

        toast({
          title: "Disciplina adicionada",
          description: "As respostas foram adicionadas ao PEI existente.",
          variant: "success",
        });

        router.push(`/pei/${id}`);
        return;
      }

      const payload: CreatePEIApiPayload = {
        studentID: aluno.id,
        userID: user.id,
        serie: serieSelecionada,
        schoolYear: String(new Date().getFullYear()),
        subjects: [subjectPayload],
      };

      const created = await createPEI(payload);
      removeDraft();

      toast({
        title: "PEI salvo",
        description: "PEI foi salvo com sucesso.",
        variant: "success",
      });

      router.push(`/pei/${created?.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description:
          error instanceof Error ? error.message : "Erro desconhecido.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-3 sm:p-6 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleBack}>
            Voltar
          </Button>
        </div>
        {openQuestions && (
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
        )}
      </div>
      {!openQuestions && availableDraft && (
        <div className="max-w-[80rem] mx-auto mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-amber-900">
            <p className="font-semibold">Rascunho encontrado</p>
            <p>
              {availableDraft.subtitle || "Avaliação PEI"} •{" "}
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
      {!isAddSubjectMode &&
        !openSubjects &&
        !openQuestions &&
        !openEducacaoInfantil && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-[80rem] mx-auto mt-6 sm:mt-12">
          <PEICardSerie
            key="educacao-infantil"
            title="Educação Infantil"
            description="0 a 5 anos"
            circleText="EI"
            onClick={() => {
              setSerieSelecionada(null);
              setDisciplinaSelecionada(null);
              setOpenSubjects(false);
              setOpenQuestions(false);
              setRespostas({});
              setRespostaSelecionada(null);
              setCurrentIndex(0);
              setFaixaEducacaoInfantil(null);
              setOpenEducacaoInfantil(true);
            }}
          />
          {SERIES_CATALOG.map((serie) => (
            <PEICardSerie
              key={serie.key}
              title={serie.title}
              description={serie.description}
              circleText={serie.circleText}
              onClick={() => {
                setOpenEducacaoInfantil(false);
                setFaixaEducacaoInfantil(null);
                setSerieSelecionada(serie.title);
                setOpenSubjects(true);
              }}
            />
          ))}
        </div>
      )}
      {openEducacaoInfantil && !openQuestions && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-[80rem] mx-auto mt-6 sm:mt-12 transition-opacity duration-300">
          {(() => {
            const jaTemEI =
              isAddSubjectMode && subjectsJaAdicionados.has("Educação Infantil");
            const baseClassName = `shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1 ${jaTemEI ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`;
            const onSelect = (faixa: "0-1" | "1-2" | "2-3" | "3-4" | "4-5") => {
              if (jaTemEI) return;
              setSerieSelecionada("Educação Infantil");
              setDisciplinaSelecionada("Educação Infantil");
              setOpenSubjects(false);
              setFaixaEducacaoInfantil(faixa);
              setOpenQuestions(true);
              setCurrentIndex(0);
              setRespostas({});
              setRespostaSelecionada(null);
            };

            return (
              <>
          <Card
            key="0-1"
            className={baseClassName}
            onClick={() => {
              onSelect("0-1");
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
            className={baseClassName}
            onClick={() => {
              onSelect("1-2");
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
            className={baseClassName}
            onClick={() => {
              onSelect("2-3");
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
            className={baseClassName}
            onClick={() => {
              onSelect("3-4");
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
            className={baseClassName}
            onClick={() => {
              onSelect("4-5");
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
              </>
            );
          })()}
        </div>
      )}
      {openSubjects && !openQuestions && (
        <div
          className={`${openSubjects ? "grid" : "hidden"} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-[80rem] mx-auto mt-6 sm:mt-12 transition-opacity duration-300`}
        >
          {disciplinasDaSerie.map((disciplina) => {
            const jaTem =
              isAddSubjectMode && subjectsJaAdicionados.has(disciplina);

            const ui = SUBJECT_UI[disciplina] ?? {
              title: disciplina,
              icon: Book,
              iconClassName: "bg-slate-500/10 text-slate-600 border-slate-200",
            };

            return (
              <PEICardSubject
                key={disciplina}
                title={ui.title}
                icon={ui.icon}
                iconClassName={ui.iconClassName}
                disabled={jaTem}
                subtitle={jaTem ? "Já adicionada" : undefined}
                onClick={() => {
                  if (jaTem) return;

                  setDisciplinaSelecionada(disciplina);
                  setOpenQuestions(true);
                  setCurrentIndex(0);
                  setRespostas({});
                  setRespostaSelecionada(null);
                }}
              />
            );
          })}
        </div>
      )}
      {openQuestions && perguntaAtual && (
        <div className="flex items-center justify-center">
          <QuestionCard
            pergunta={{
              category: `${perguntaAtual.disciplina} • ${perguntaAtual.tipo}`,
              question: perguntaAtual.pergunta,
            }}
            currentIndex={currentIndex}
            total={perguntas.length}
            autoAvancar={autoAvancar}
            loading={loading}
            disabled={isAdvancing}
            bnccCode={formatBnccCode(perguntaAtual.id)}
            respostaSelecionada={respostaSelecionada}
            respostaAnterior={respostaAnterior}
            onAnswer={handleResposta}
            onPrev={onPrev}
            onNext={onNext}
            onToggleAutoAdvance={() => setAutoAvancar((p) => !p)}
            onFinish={handleSubmit}
            canPrev={currentIndex > 0}
            canNext={currentIndex < perguntas.length - 1}
            isLast={currentIndex === perguntas.length - 1}
          />
        </div>
      )}
    </div>
  );
}
