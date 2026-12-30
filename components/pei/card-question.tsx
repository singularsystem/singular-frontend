"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Hand, Pause, Play, X } from "lucide-react";

type Resposta = "Ainda Não" | "Com Mediação" | "Sozinho";

type PerguntaBase = {
  category: string;
  question: string;
};

type Props<TPergunta extends PerguntaBase> = {
  pergunta: TPergunta;
  currentIndex: number;
  total: number;

  respostaSelecionada: Resposta | null;
  respostaAnterior?: Resposta | null;

  autoAvancar: boolean;
  loading?: boolean;
  disabled?: boolean;
  bnccCode?: string | null;

  onAnswer: (resposta: Resposta) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAutoAdvance: () => void;
  onFinish: () => void;

  canPrev: boolean;
  canNext: boolean;
  isLast: boolean;
};

export function QuestionCard<TPergunta extends PerguntaBase>({
  pergunta,
  currentIndex,
  total,
  respostaSelecionada,
  respostaAnterior,
  autoAvancar,
  loading,
  disabled,
  bnccCode,
  onAnswer,
  onPrev,
  onNext,
  onToggleAutoAdvance,
  onFinish,
  canPrev,
  canNext,
  isLast,
}: Props<TPergunta>) {
  const selected = (value: Resposta) =>
    (respostaAnterior ?? respostaSelecionada) === value;

  return (
    <Card className="w-full max-w-[850px]" key={currentIndex}>
      <CardHeader className="text-brand-navy">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="uppercase text-lg sm:text-xl font-semibold break-words">
              {pergunta.category}
            </CardTitle>
            <CardDescription className="text-brand-navy font-medium">
              Pergunta {currentIndex + 1} de {total}
            </CardDescription>
          </div>
          {bnccCode && (
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-brand-navy shrink-0">
              BNCC: {bnccCode}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="min-h-[7.5rem] sm:min-h-[8.5rem] flex items-center text-lg sm:text-2xl font-medium tracking-tight text-blue-900 break-words">
          {pergunta.question}
        </div>

        <div className="mt-6 space-y-4">
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-pressed={selected("Ainda Não")}
            onKeyDown={(e) => {
              if (!disabled && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onAnswer("Ainda Não");
              }
            }}
            onClick={() => {
              if (!disabled) onAnswer("Ainda Não");
            }}
            aria-disabled={disabled}
            className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              disabled
                ? "opacity-75 pointer-events-none"
                : "hover:cursor-pointer transform hover:-translate-y-1"
            } ${
              selected("Ainda Não")
                ? "bg-red-50 border-red-400"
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
            tabIndex={disabled ? -1 : 0}
            aria-pressed={selected("Com Mediação")}
            onKeyDown={(e) => {
              if (!disabled && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onAnswer("Com Mediação");
              }
            }}
            onClick={() => {
              if (!disabled) onAnswer("Com Mediação");
            }}
            aria-disabled={disabled}
            className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              disabled
                ? "opacity-75 pointer-events-none"
                : "hover:cursor-pointer transform hover:-translate-y-1"
            } ${
              selected("Com Mediação")
                ? "bg-yellow-50 border-yellow-400"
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
            tabIndex={disabled ? -1 : 0}
            aria-pressed={selected("Sozinho")}
            onKeyDown={(e) => {
              if (!disabled && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onAnswer("Sozinho");
              }
            }}
            onClick={() => {
              if (!disabled) onAnswer("Sozinho");
            }}
            aria-disabled={disabled}
            className={`flex items-center gap-3 sm:gap-4 border-2 rounded-lg p-3 sm:p-4 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              disabled
                ? "opacity-75 pointer-events-none"
                : "hover:cursor-pointer transform hover:-translate-y-1"
            } ${
              selected("Sozinho")
                ? "bg-green-50 border-green-400"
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
            canPrev ? "visible" : "invisible"
          }`}
          onClick={onPrev}
        >
          Anterior
        </button>

        <button
          type="button"
          onClick={onToggleAutoAdvance}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium border rounded-md hover:bg-gray-100 ${
            canNext ? "visible" : "invisible"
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
            canNext ? "visible" : "invisible"
          }`}
          onClick={onNext}
          disabled={autoAvancar && !respostaAnterior && !respostaSelecionada}
        >
          Próxima
        </button>

        <button
          disabled={!!loading}
          className={`px-4 py-2 text-sm font-medium bg-brand-navy text-white rounded-md hover:bg-brand-navy-light ${
            isLast ? "block" : "hidden"
          }`}
          onClick={onFinish}
        >
          {loading ? "Salvando..." : "Finalizar Avaliação"}
        </button>
      </CardFooter>
    </Card>
  );
}
