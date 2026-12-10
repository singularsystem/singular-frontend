"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { env } from "@/source/infrastructure/common/config/env";
import { buildCheckoutUrl } from "@/source/view-model/plan/buildCheckoutUrl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldCheck,
  FileText,
  GraduationCap,
  Building2,
  Landmark,
  Gift,
  BookOpen,
  ArrowRight,
  Lock,
  Check,
  Award,
  HeartHandshake,
  QrCode,
  FileCheck2,
  BrainCircuit,
  MessageSquare,
  ArrowUp,
  Clock,
  ClipboardCheck,
  Users,
  BarChart3,
  BookMarked,
  Compass,
  Layers,
  Target,
  SlidersHorizontal,
  UserCheck,
  ChevronRight,
} from "lucide-react";

type BillingCycle = "mensal" | "trimestral" | "anual";
type AudienceFilter = "professor" | "institucional" | "todos";

interface SelectedPlanModal {
  open: boolean;
  planName: string;
  planSubtitle: string;
  category: "professor" | "institucional";
  priceText: string;
}

/**
 * Componente utilitário de animação suave ao rolar a tela (Scroll Reveal)
 */
function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  direction = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: "up" | "left" | "right" | "scale";
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: "opacity-0 translate-y-7",
    left: "opacity-0 -translate-x-7",
    right: "opacity-0 translate-x-7",
    scale: "opacity-0 scale-95",
  }[direction];

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-700 will-change-transform ${
        isVisible
          ? "opacity-100 translate-y-0 translate-x-0 scale-100"
          : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}

const AI_EXAMPLES = [
  {
    id: "pei",
    label: "PEI • TEA 3º ano",
    prompt: "Monte um PEI para um estudante com TEA no 3º ano.",
    steps: [
      "Lê o Estudo de Caso: histórico, potencialidades e barreiras reais",
      "Cruza com as habilidades exatas da BNCC e Decreto 12.773/2025",
      "Define metas mensuráveis e estratégias de sala de aula",
      "6 metas sugeridas. Quem revisa e assina é o professor",
    ],
  },
  {
    id: "paee",
    label: "PAEE • AEE Semanal",
    prompt: "Estruture um PAEE focado em comunicação e autonomia.",
    steps: [
      "Parte dos registros pedagógicos e observações do Estudo de Caso",
      "Organiza o cronograma de atendimentos e recursos de acessibilidade",
      "Propõe atividades adaptadas com critérios claros de acompanhamento",
      "PAEE completo em ~3 min. Totalmente editável pelo professor",
    ],
  },
  {
    id: "atividade",
    label: "Atividade Adaptada",
    prompt: "Adapte uma atividade de matemática com apoio visual.",
    steps: [
      "Identifica o nível funcional e o hiperfoco do estudante",
      "Simplifica enunciados mantendo o objetivo curricular da BNCC",
      "Gera orientações de mediação e pistas visuais prontas para aplicar",
      "Material pronto para impressão ou PDF oficial da turma",
    ],
  },
];

export default function LandingPage() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("anual");
  // Professor selecionado por padrão para destacar os planos individuais
  const [audienceFilter, setAudienceFilter] =
    useState<AudienceFilter>("professor");
  const [activeAiExample, setActiveAiExample] = useState(0);
  const [showComparisonTable, setShowComparisonTable] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [modalState, setModalState] = useState<SelectedPlanModal>({
    open: false,
    planName: "",
    planSubtitle: "",
    category: "professor",
    priceText: "",
  });

  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    professionalsCount: "",
  });
  const [submittedLead, setSubmittedLead] = useState(false);
  const [checkoutUnavailableMessage, setCheckoutUnavailableMessage] = useState<
    string | null
  >(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setIsScrolled(scrollTop > 16);
      setShowBackToTop(scrollTop > 420);
      setScrollProgress(
        docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0
      );
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToPlans = (filter: AudienceFilter) => {
    setAudienceFilter(filter);
    const el = document.getElementById("planos");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getPrice = (baseMonthly: number) => {
    if (billingCycle === "mensal") {
      return {
        value: baseMonthly.toFixed(2).replace(".", ","),
        period: "/mês",
        note: "Cobrado mensalmente • Garantia de 7 dias",
      };
    }
    if (billingCycle === "trimestral") {
      const discounted = baseMonthly * 0.92;
      return {
        value: discounted.toFixed(2).replace(".", ","),
        period: "/mês",
        note: "Plano trimestral (8% OFF) • Garantia de 7 dias",
      };
    }
    const discounted = baseMonthly * 0.85;
    return {
      value: discounted.toFixed(2).replace(".", ","),
      period: "/mês",
      note: "Em até 12x no anual + Curso Astra + E-book",
    };
  };

  const standardPrice = getPrice(47.9);
  const goldenPrice = getPrice(59.9);
  const currentAi = AI_EXAMPLES[activeAiExample];

  const handlePlanCheckout = (
    plan: "Standard" | "Golden" | "Empresa",
    fallbackModal?: {
      planName: string;
      planSubtitle: string;
      category: "professor" | "institucional";
      priceText: string;
    }
  ) => {
    const decision = buildCheckoutUrl({
      planoAtual: plan,
      motivoBloqueio: "direct",
      variaveis: env.getCheckoutVars(),
      // Standard/Golden: produto Kiwify do ciclo selecionado na aba.
      cicloCobranca: plan === "Empresa" ? undefined : billingCycle,
    });

    if (decision.url) {
      setCheckoutUnavailableMessage(null);
      window.open(decision.url, "_blank", "noopener,noreferrer");
      return;
    }

    if (plan === "Empresa" && fallbackModal) {
      setCheckoutUnavailableMessage(null);
      handleOpenPlanModal(
        fallbackModal.planName,
        fallbackModal.planSubtitle,
        fallbackModal.category,
        fallbackModal.priceText
      );
      return;
    }

    setCheckoutUnavailableMessage(
      "Compra indisponível no momento. Tente novamente em instantes ou entre em contato com o suporte."
    );
  };

  const handleOpenPlanModal = (
    planName: string,
    planSubtitle: string,
    category: "professor" | "institucional",
    priceText: string
  ) => {
    setSubmittedLead(false);
    setModalState({
      open: true,
      planName,
      planSubtitle,
      category,
      priceText,
    });
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedLead(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-navy selection:bg-brand-orange/25 selection:text-brand-navy overflow-x-hidden">
      {/* HEADER MINIMALISTA COM ATALHO EM DESTAQUE PARA ESCOLAS NO TOPO */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md border-b border-slate-200/70 shadow-[0_2px_16px_rgba(17,30,66,0.04)] h-16"
            : "bg-white/90 backdrop-blur-sm border-b border-slate-100 h-16 sm:h-20"
        }`}
      >
        {/* Barra ultrafina de progresso de leitura */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-[2.5px] bg-brand-orange transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center shrink-0 transition-opacity hover:opacity-90"
          >
            <BrandLogo
              bg="light"
              width={165}
              priority
              className="w-[128px] sm:w-[165px]"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#planos"
              onClick={(e) => {
                e.preventDefault();
                navigateToPlans("professor");
              }}
              className="text-brand-navy font-semibold hover:text-brand-link transition-colors"
            >
              Planos Professor
            </a>
            <button
              type="button"
              onClick={() => navigateToPlans("institucional")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-ice border border-slate-200/80 text-brand-navy font-semibold hover:border-brand-orange/60 hover:bg-brand-orange/10 transition-all text-xs"
            >
              <Building2 className="h-3.5 w-3.5 text-brand-orange" />
              <span>Para Escolas & Redes</span>
            </button>
            <a
              href="#ecossistema"
              className="hover:text-brand-navy transition-colors"
            >
              Ecossistema
            </a>
            <a
              href="#ia-especializada"
              className="hover:text-brand-navy transition-colors"
            >
              Apoio com IA
            </a>
            <a href="#faq" className="hover:text-brand-navy transition-colors">
              Dúvidas
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateToPlans("institucional")}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-brand-ice border border-slate-200 text-[11px] font-semibold text-brand-navy"
            >
              <Building2 className="h-3 w-3 text-brand-orange" />
              <span>Escolas</span>
            </button>
            <Link href="/login">
              <Button
                variant="ghost"
                className="h-9 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm text-brand-navy hover:bg-brand-ice font-medium"
              >
                Entrar
              </Button>
            </Link>
            <Button
              type="button"
              onClick={() => navigateToPlans("professor")}
              className="hover-shine h-9 sm:h-10 px-3.5 sm:px-5 rounded-full text-xs sm:text-sm bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-bold shadow-sm hover:shadow-md transition-all"
            >
              Ver Planos
            </Button>
          </div>
        </div>
      </header>

      {/* HERO MINIMALISTA CLARO (ESTILO VINCULOO + PALETA SINGULAR) */}
      <section className="relative bg-white pt-10 pb-16 sm:pt-14 sm:pb-24 overflow-hidden">
        {/* Glow bem suave e respiração sutil ao fundo */}
        <div className="absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-brand-orange/[0.04] via-brand-ice/40 to-white pointer-events-none" />
        <div
          aria-hidden="true"
          className="animate-pulse-soft absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[260px] rounded-full bg-brand-orange/[0.07] blur-3xl pointer-events-none"
        />

        {/* Detalhes geométricos minimalistas flutuantes */}
        <svg
          aria-hidden="true"
          className="animate-float-alt hidden md:block absolute top-20 right-[10%] w-16 h-16 text-brand-orange/55 pointer-events-none"
          viewBox="0 0 64 64"
          fill="none"
        >
          <path
            d="M10 42C18 18 42 12 52 24C58 31 50 40 42 36C36 33 38 22 48 16"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          className="animate-float-slow hidden md:block absolute top-48 left-[8%] w-5 h-5 text-brand-navy/25 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 3L21 19H3L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <div
          aria-hidden="true"
          className="animate-pulse-soft hidden md:block absolute top-28 left-[14%] w-2.5 h-2.5 rounded-full bg-brand-orange/65 pointer-events-none"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Atalho elegante no topo para Escolas & Redes */}
          <div
            className="animate-hero-enter flex justify-center mb-7"
            style={{ animationDelay: "40ms" }}
          >
            <button
              type="button"
              onClick={() => navigateToPlans("institucional")}
              className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(17,30,66,0.04)] hover:border-brand-orange/60 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-xs sm:text-sm text-slate-600"
            >
              <span className="inline-flex items-center gap-1 font-semibold text-brand-navy">
                <Building2 className="h-3.5 w-3.5 text-brand-orange transition-transform duration-300 group-hover:scale-110" />
                Para Escolas e Secretarias
              </span>
              <span className="text-slate-300">|</span>
              <span className="group-hover:text-brand-link transition-colors inline-flex items-center gap-0.5 font-medium">
                Ver planos institucionais
                <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </button>
          </div>

          {/* Headline centralizada limpa */}
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <h1
              className="animate-hero-enter text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-tight leading-[1.08] text-brand-navy"
              style={{ animationDelay: "120ms" }}
            >
              Inclusão que
              <span className="block text-brand-orange mt-1">
                sai do papel em minutos.
              </span>
            </h1>

            <p
              className="animate-hero-enter text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed"
              style={{ animationDelay: "200ms" }}
            >
              O <strong className="text-brand-navy font-semibold">Singular System</strong>{" "}
              é a plataforma de educação especial e inclusiva onde o professor e
              a escola elaboram Estudo de Caso, PEI e PAEE alinhados à{" "}
              <strong className="text-brand-navy font-semibold">BNCC</strong> e ao{" "}
              <strong className="text-brand-navy font-semibold">
                Decreto 12.773/2025
              </strong>{" "}
              — sem burocracia, com foco no aluno.
            </p>

            {/* CTAs limpos e objetivos */}
            <div
              className="animate-hero-enter flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"
              style={{ animationDelay: "280ms" }}
            >
              <Button
                type="button"
                size="lg"
                onClick={() => navigateToPlans("professor")}
                className="hover-shine w-full sm:w-auto h-12 px-7 rounded-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-bold text-sm sm:text-base shadow-md shadow-brand-orange/20 hover:shadow-xl hover:shadow-brand-orange/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 group"
              >
                <span>Ver planos para Professores</span>
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Button>
              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-7 rounded-full border-slate-200 bg-white text-brand-navy hover:bg-brand-ice hover:border-brand-navy/30 hover:-translate-y-0.5 active:translate-y-0 font-semibold text-sm sm:text-base transition-all duration-300"
                >
                  Acessar Plataforma
                </Button>
              </Link>
            </div>
          </div>

          {/* LEQUE DE CARDS VISUAIS (INSPIRADO NO MOSAICO FLUTUANTE DA VINCULOO) */}
          <div
            className="animate-hero-enter mt-12 sm:mt-16"
            style={{ animationDelay: "360ms" }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-center max-w-5xl mx-auto">
              {/* Card 1 */}
              <div className="group bg-sky-50/80 border border-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(17,30,66,0.06)] ring-1 ring-slate-200/70 lg:-rotate-3 lg:translate-y-3 transition-all duration-500 ease-out hover:rotate-0 hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_18px_40px_rgba(17,30,66,0.12)] cursor-default">
                <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-navy mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <FileText className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
                  Etapa 1
                </p>
                <p className="font-heading font-bold text-sm text-brand-navy mt-0.5">
                  Estudo de Caso
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-white" />
                  <div className="h-1.5 w-4/5 rounded-full bg-sky-200/80 transition-all duration-500 group-hover:w-full" />
                  <div className="h-1.5 w-3/5 rounded-full bg-white" />
                </div>
              </div>

              {/* Card 2 */}
              <div className="group bg-orange-50/80 border border-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(17,30,66,0.06)] ring-1 ring-slate-200/70 lg:-rotate-1 lg:translate-y-1 transition-all duration-500 ease-out hover:rotate-0 hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_18px_40px_rgba(255,118,35,0.14)] cursor-default">
                <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-orange mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <BrainCircuit className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-link">
                  Etapa 2
                </p>
                <p className="font-heading font-bold text-sm text-brand-navy mt-0.5">
                  PEI + BNCC
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand-orange transition-transform duration-300 group-hover:scale-125" />
                    <div className="h-1.5 flex-1 rounded-full bg-white" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 transition-transform duration-300 group-hover:scale-125" />
                    <div className="h-1.5 w-3/4 rounded-full bg-white" />
                  </div>
                </div>
              </div>

              {/* Card 3 (Central em destaque com flutuação suave) */}
              <div className="group animate-float-slow col-span-2 sm:col-span-1 bg-brand-navy text-white border border-brand-navy-light rounded-2xl p-5 shadow-[0_16px_40px_rgba(17,30,66,0.18)] lg:-translate-y-2 transition-all duration-500 hover:shadow-[0_22px_50px_rgba(17,30,66,0.28)] hover:border-brand-orange/60 hover:scale-[1.04] cursor-default">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-orange text-brand-navy flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-brand-orange">
                    ~3 min
                  </span>
                </div>
                <p className="font-heading font-bold text-base">
                  Apoio Singular
                </p>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  De 3 horas manuais para 3 minutos com respaldo técnico.
                </p>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-brand-orange font-semibold">
                  <span>Decreto 12.773</span>
                  <span>100% BNCC</span>
                </div>
              </div>

              {/* Card 4 */}
              <div className="group bg-emerald-50/80 border border-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(17,30,66,0.06)] ring-1 ring-slate-200/70 lg:rotate-1 lg:translate-y-1 transition-all duration-500 ease-out hover:rotate-0 hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_18px_40px_rgba(16,185,129,0.12)] cursor-default">
                <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-700 mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Etapa 3
                </p>
                <p className="font-heading font-bold text-sm text-brand-navy mt-0.5">
                  PAEE & Metas
                </p>
                <div className="mt-3 space-y-2">
                  <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                    <div className="h-full w-4/5 bg-emerald-500 rounded-full transition-all duration-500 group-hover:w-[92%]" />
                  </div>
                  <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                    <div className="h-full w-3/5 bg-brand-navy/70 rounded-full transition-all duration-500 group-hover:w-4/5" />
                  </div>
                </div>
              </div>

              {/* Card 5 */}
              <div className="group hidden sm:block bg-slate-50 border border-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(17,30,66,0.06)] ring-1 ring-slate-200/70 lg:rotate-3 lg:translate-y-3 transition-all duration-500 ease-out hover:rotate-0 hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_18px_40px_rgba(17,30,66,0.12)] cursor-default">
                <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-navy mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <QrCode className="h-4 w-4" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Validação
                </p>
                <p className="font-heading font-bold text-sm text-brand-navy mt-0.5">
                  PDF & QR Code
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                  <span>Assinatura oficial</span>
                </div>
              </div>
            </div>
          </div>

          {/* Faixa discreta de credenciais / conformidade */}
          <div className="mt-14 pt-8 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-orange" />
              Decreto nº 12.773/2025
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-navy/60" />
              Alinhado à BNCC
            </span>
            <span className="inline-flex items-center gap-1.5">
              <QrCode className="h-4 w-4 text-brand-navy/60" />
              Validação Pública por QR Code
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-brand-navy/60" />
              Garantia de 7 dias para Professores
            </span>
          </div>
        </div>
      </section>

      {/* SEÇÃO DE PLANOS E PREÇOS — PROFESSOR EM DESTAQUE POR PADRÃO */}
      <section
        id="planos"
        className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-brand-ice/70 border-y border-slate-200/60 scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto w-full">
          <RevealOnScroll className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-link">
              Planos e Preços
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight">
              {audienceFilter === "institucional" ? (
                <>
                  Soluções para{" "}
                  <span className="text-brand-orange">
                    Escolas e Redes Públicas
                  </span>
                </>
              ) : (
                <>
                  Preços pensados para a rotina do{" "}
                  <span className="text-brand-orange">Professor</span>
                </>
              )}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
              {audienceFilter === "institucional"
                ? "Gestão multiprofissional com múltiplas senhas, painel administrativo e Relatório Biopsicossocial integrado."
                : "Nos planos individuais, você mesmo cadastra seus alunos e gera Estudo de Caso, PEI e PAEE em minutos com total autonomia."}
            </p>
          </RevealOnScroll>

          {/* CONTROLES MINIMALISTAS: PÚBLICO + CICLO DE COBRANÇA */}
          <RevealOnScroll
            delayMs={80}
            className="mt-10 flex flex-col lg:flex-row items-center justify-between gap-4 max-w-4xl mx-auto"
          >
            {/* Filtro de modalidade (Professor padrão) */}
            <div className="inline-flex items-center p-1 rounded-full bg-white border border-slate-200/90 shadow-sm w-full sm:w-auto justify-center">
              {[
                {
                  id: "professor" as AudienceFilter,
                  label: "Para Professores",
                  icon: GraduationCap,
                },
                {
                  id: "institucional" as AudienceFilter,
                  label: "Escolas & Redes",
                  icon: Building2,
                },
                {
                  id: "todos" as AudienceFilter,
                  label: "Todos (4)",
                  icon: Layers,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = audienceFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAudienceFilter(tab.id)}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? "bg-brand-navy text-white shadow-sm"
                        : "text-slate-600 hover:text-brand-navy"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Seletor de ciclo (relevante para planos de professor) */}
            {audienceFilter !== "institucional" && (
              <div className="inline-flex items-center p-1 rounded-full bg-white border border-slate-200/90 shadow-sm w-full sm:w-auto justify-center">
                <button
                  type="button"
                  onClick={() => setBillingCycle("mensal")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    billingCycle === "mensal"
                      ? "bg-brand-navy text-white font-semibold"
                      : "text-slate-600 hover:text-brand-navy"
                  }`}
                >
                  Mensal
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("trimestral")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1 ${
                    billingCycle === "trimestral"
                      ? "bg-brand-navy text-white font-semibold"
                      : "text-slate-600 hover:text-brand-navy"
                  }`}
                >
                  <span>Trimestral</span>
                  <span className="text-[10px] font-bold text-brand-link bg-brand-orange/15 px-1.5 py-0.5 rounded-full">
                    -8%
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("anual")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    billingCycle === "anual"
                      ? "bg-brand-orange text-brand-navy shadow-sm"
                      : "text-slate-700 hover:text-brand-navy"
                  }`}
                >
                  <span>Anual</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      billingCycle === "anual"
                        ? "bg-brand-navy text-white"
                        : "bg-brand-orange/15 text-brand-link"
                    }`}
                  >
                    -15%
                  </span>
                </button>
              </div>
            )}
          </RevealOnScroll>

          {/* GRADE DOS PLANOS */}
          {checkoutUnavailableMessage && (
            <div
              role="alert"
              className="mt-6 max-w-4xl mx-auto rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-center text-sm font-medium text-amber-900"
            >
              {checkoutUnavailableMessage}
            </div>
          )}

          <div
            key={audienceFilter}
            className={`animate-hero-enter mt-10 grid grid-cols-1 gap-6 ${
              audienceFilter === "todos"
                ? "md:grid-cols-2 xl:grid-cols-4"
                : "md:grid-cols-2 max-w-4xl mx-auto"
            }`}
          >
            {/* PLANO 1: STANDARD / PRÓ (PROFESSOR) */}
            {(audienceFilter === "todos" || audienceFilter === "professor") && (
              <RevealOnScroll delayMs={40} className="h-full">
                <div className="group h-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_4px_20px_rgba(17,30,66,0.03)] hover:shadow-[0_16px_44px_rgba(17,30,66,0.10)] hover:border-brand-navy/25 hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between p-7 relative">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full transition-colors duration-300 group-hover:bg-brand-navy group-hover:text-white">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Professor
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        1 Login Individual
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-brand-navy">
                      Padrão Standard{" "}
                      <span className="text-sm font-normal text-slate-500">
                        (Plano Pró)
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                      Para o professor autônomo organizar sua turma com cota
                      controlada de alunos e documentos.
                    </p>

                    <div className="my-6 pb-6 border-b border-slate-100">
                      <div
                        key={`std-${billingCycle}`}
                        className="animate-price-pop flex items-baseline gap-1"
                      >
                        <span className="text-sm font-semibold text-slate-400">
                          R$
                        </span>
                        <span className="text-4xl font-extrabold text-brand-navy tracking-tight transition-transform duration-300 group-hover:scale-105 origin-left">
                          {standardPrice.value}
                        </span>
                        <span className="text-sm text-slate-500">
                          {standardPrice.period}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">
                        {standardPrice.note}
                      </p>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Até 12 alunos ativos</strong> com cadastro
                          autônomo
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Estudo de Caso</strong> completo +{" "}
                          <strong>PEI e PAEE</strong> com IA
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Avaliação curricular da <strong>BNCC</strong> e
                          Decreto 12.773/2025
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          Exportação em PDF oficial pronto para assinatura
                        </span>
                      </li>
                    </ul>

                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-400">
                      <p className="flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Sem Relatório Biopsicossocial (exclusivo
                          Escola/Público)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <Button
                      onClick={() => handlePlanCheckout("Standard")}
                      className="hover-shine w-full h-12 rounded-full bg-brand-navy hover:bg-brand-orange hover:text-brand-navy text-white text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                    >
                      Assinar com garantia de 7 dias
                    </Button>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Teste por 7 dias sem compromisso. Se não gostar, devolvemos 100% do seu dinheiro. A garantia de 7 dias vale uma vez por CPF.
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            )}

            {/* PLANO 2: GOLDEN / ESPECIALISTA (PROFESSOR - DESTAQUE PRINCIPAL) */}
            {(audienceFilter === "todos" || audienceFilter === "professor") && (
              <RevealOnScroll delayMs={100} className="h-full">
                <div className="group h-full bg-white rounded-3xl border-2 border-brand-orange shadow-[0_12px_40px_rgba(255,118,35,0.12)] hover:shadow-[0_22px_54px_rgba(255,118,35,0.22)] hover:-translate-y-2.5 transition-all duration-300 flex flex-col justify-between p-7 relative ring-4 ring-brand-orange/[0.06] hover:ring-brand-orange/15">
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-orange text-brand-navy text-[11px] font-extrabold uppercase tracking-wider px-4 py-1 rounded-full shadow-sm whitespace-nowrap transition-transform duration-300 group-hover:scale-105">
                    ★ Mais escolhido pelos professores
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4 mt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-link bg-brand-orange/15 px-2.5 py-1 rounded-full">
                        <Award className="h-3.5 w-3.5 text-brand-orange" />
                        Professor Ouro
                      </span>
                      <span className="text-[11px] font-semibold text-brand-navy bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                        1 Login Individual
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-brand-navy">
                      Padrão Golden{" "}
                      <span className="text-sm font-medium text-brand-link">
                        (Especialista Ouro)
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Geração ilimitada de Estudos de Caso, PEI e PAEE +
                      Atividades Adaptadas por IA.
                    </p>

                    <div className="my-6 pb-6 border-b border-slate-100">
                      <div
                        key={`gold-${billingCycle}`}
                        className="animate-price-pop flex items-baseline gap-1"
                      >
                        <span className="text-sm font-semibold text-slate-400">
                          R$
                        </span>
                        <span className="text-4xl font-extrabold text-brand-navy tracking-tight transition-transform duration-300 group-hover:scale-105 origin-left">
                          {goldenPrice.value}
                        </span>
                        <span className="text-sm text-slate-500">
                          {goldenPrice.period}
                        </span>
                      </div>
                      <p className="text-xs text-brand-link font-medium mt-1.5">
                        {goldenPrice.note}
                      </p>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Estudo de Caso, PEI e PAEE Ilimitados</strong>{" "}
                          (até 30 alunos ativos)
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Atividades Adaptadas por IA</strong> e
                          acompanhamento contínuo
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Cadastro autônomo completo</strong> sem
                          depender de gestor
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          Comunidade exclusiva de professores de AEE
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 transition-transform duration-200 hover:translate-x-1">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Bônus (Anual/À vista):</strong> Curso
                          Plataforma Astra + E-book
                        </span>
                      </li>
                    </ul>

                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-400">
                      <p className="flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Sem Relatório Biopsicossocial (exclusivo
                          Escola/Público)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <Button
                      onClick={() => handlePlanCheckout("Golden")}
                      className="hover-shine w-full h-12 rounded-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy text-sm font-bold shadow-md shadow-brand-orange/25 hover:shadow-xl hover:shadow-brand-orange/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 group/btn flex items-center justify-center gap-1.5"
                    >
                      <span>Assinar com garantia de 7 dias</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1.5" />
                    </Button>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Teste por 7 dias sem compromisso. Se não gostar, devolvemos 100% do seu dinheiro. A garantia de 7 dias vale uma vez por CPF.
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            )}

            {/* PLANO 3: MÓDULO EMPRESA (COLÉGIOS E CLÍNICAS) */}
            {(audienceFilter === "todos" ||
              audienceFilter === "institucional") && (
              <RevealOnScroll delayMs={60} className="h-full">
                <div className="group h-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_4px_20px_rgba(17,30,66,0.03)] hover:shadow-[0_16px_44px_rgba(17,30,66,0.10)] hover:border-blue-300 hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between p-7 relative">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-1 rounded-full">
                        <Building2 className="h-3.5 w-3.5" />
                        Módulo Empresa
                      </span>
                      <span className="text-[11px] font-medium text-blue-700 bg-blue-50/70 px-2.5 py-0.5 rounded-full">
                        Múltiplas Senhas
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-brand-navy">
                      Colégios & Clínicas
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                      Gestão multiprofissional para escolas privadas e clínicas
                      com senhas por perfil.
                    </p>

                    <div className="my-6 pb-6 border-b border-slate-100">
                      <span className="text-3xl font-extrabold text-brand-navy">
                        Sob Medida
                      </span>
                      <p className="text-xs text-slate-500 mt-1.5">
                        Pacote de licenças conforme o nº de profissionais
                      </p>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Múltiplos Logins:</strong> Administrativo,
                          Professores, Psicólogos e Psicopedagogos
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Perfil Administrativo:</strong> cadastra a
                          escola, alunos e vincula o corpo docente
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Relatório Biopsicossocial Modular:</strong>{" "}
                          Psicólogo e/ou Psicopedagogo
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                          Escalas diagnósticas integradas (CARS, M-CHAT e
                          SNAP-IV)
                        </span>
                      </li>
                    </ul>

                    <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-400">
                      <p className="flex items-start gap-1.5">
                        <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>
                          Sem Assistente Social (equipe clínica escolar)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <Button
                      variant="outline"
                      onClick={() =>
                        handlePlanCheckout("Empresa", {
                          planName: "Módulo Empresa (Colégios & Clínicas)",
                          planSubtitle:
                            "Múltiplas Senhas • Administrativo + Professores + Psicólogo/Psicopedagogo",
                          category: "institucional",
                          priceText: "Plano Institucional Sob Medida",
                        })
                      }
                      className="w-full h-12 rounded-full border-2 border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white text-sm font-semibold transition-all"
                    >
                      Configurar Acessos da Escola
                    </Button>
                  </div>
                </div>
              </RevealOnScroll>
            )}

            {/* PLANO 4: MÓDULO PÚBLICO (REDES PÚBLICAS E ESTADOS) */}
            {(audienceFilter === "todos" ||
              audienceFilter === "institucional") && (
              <RevealOnScroll delayMs={120} className="h-full">
                <div className="group h-full bg-brand-navy text-white rounded-3xl border border-brand-navy-light shadow-[0_12px_36px_rgba(17,30,66,0.16)] hover:shadow-[0_22px_54px_rgba(17,30,66,0.28)] hover:border-brand-orange/60 hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between p-7 relative">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange bg-white/10 px-2.5 py-1 rounded-full">
                        <Landmark className="h-3.5 w-3.5" />
                        Módulo Público
                      </span>
                      <span className="text-[11px] font-medium text-slate-200 bg-white/10 px-2.5 py-0.5 rounded-full">
                        Rede Completa
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white">
                      Redes Públicas & Estado
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                      Arquitetura municipal completa para Secretarias de
                      Educação e redes públicas.
                    </p>

                    <div className="my-6 pb-6 border-b border-white/10">
                      <span className="text-3xl font-extrabold text-brand-orange">
                        Gestão em Rede
                      </span>
                      <p className="text-xs text-slate-300 mt-1.5">
                        Licenciamento para Secretarias Municipais e Estaduais
                      </p>
                    </div>

                    <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Hierarquia Completa:</strong> Secretário,
                          Gestor, Diretores, Coordenadores e Professores
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          <strong>Relatório Biopsicossocial Tríplice:</strong>{" "}
                          Psicólogo + Psicopedagogo + Assistente Social
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          Carimbo digital multi-assinaturas e{" "}
                          <strong>QR Code de validação pública</strong>
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                        <span>
                          Painel de estatísticas e indicadores da rede de AEE
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-7">
                    <Button
                      onClick={() =>
                        handleOpenPlanModal(
                          "Módulo Gestão Pública (Redes Públicas & Estado)",
                          "Rede Completa • Secretário + Escolas + Equipe Tríplice (Psicólogo, Psicopedagogo e Assistente Social)",
                          "institucional",
                          "Licenciamento Público B2G"
                        )
                      }
                      className="hover-shine w-full h-12 rounded-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy text-sm font-bold transition-all"
                    >
                      Falar com Consultor Público
                    </Button>
                  </div>
                </div>
              </RevealOnScroll>
            )}
          </div>

          {/* BANNER DISCRETO DE CONVERSÃO CRUZADA (QUANDO EM PROFESSOR, CONVIDA ESCOLAS) */}
          {audienceFilter === "professor" && (
            <RevealOnScroll
              delayMs={140}
              className="mt-8 max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="hidden sm:flex h-10 w-10 rounded-xl bg-brand-ice text-brand-navy items-center justify-center shrink-0">
                  <Building2 className="h-5 w-5 text-brand-orange" />
                </div>
                <div>
                  <p className="text-sm font-bold text-brand-navy">
                    Representa uma Escola, Clínica ou Secretaria de Educação?
                  </p>
                  <p className="text-xs text-slate-500">
                    Conheça os módulos com múltiplas senhas, painel
                    administrativo e Relatório Biopsicossocial.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAudienceFilter("institucional")}
                className="rounded-full border-brand-navy/20 text-brand-navy hover:bg-brand-navy hover:text-white text-xs font-semibold shrink-0"
              >
                Ver Planos Escolares
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </RevealOnScroll>
          )}

          {/* BOTÃO EXPANSÍVEL PARA COMPARATIVO TÉCNICO (MANTÉM O VISUAL LIMPO) */}
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowComparisonTable((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-link transition-colors px-4 py-2 rounded-full bg-white border border-slate-200/90 shadow-sm"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-orange" />
              <span>
                {showComparisonTable
                  ? "Ocultar comparativo técnico das modalidades"
                  : "Comparar permissões entre Professor, Escola e Rede Pública"}
              </span>
            </button>
          </div>

          {showComparisonTable && (
            <div className="mt-6 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden animate-in fade-in duration-300">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-brand-navy">
                      <th className="py-4 px-5 font-bold">
                        Recurso / Permissão
                      </th>
                      <th className="py-4 px-4 font-bold text-center">
                        Standard (Pró)
                      </th>
                      <th className="py-4 px-4 font-bold text-center bg-brand-orange/5">
                        Golden (Ouro)
                      </th>
                      <th className="py-4 px-4 font-bold text-center">
                        Colégios & Clínicas
                      </th>
                      <th className="py-4 px-4 font-bold text-center">
                        Redes Públicas
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {[
                      {
                        feature: "Quantidade de Senhas / Logins",
                        standard: "1 Login Individual",
                        golden: "1 Login Individual",
                        empresa: "Múltiplas (por escola)",
                        publico: "Múltiplas em Rede",
                      },
                      {
                        feature: "Quem cadastra os alunos?",
                        standard: "O próprio Professor",
                        golden: "O próprio Professor",
                        empresa: "Administrativo da Escola",
                        publico: "Secretaria / Administrativo",
                      },
                      {
                        feature: "Estudo de Caso, PEI e PAEE",
                        standard: "Até 12 alunos ativos",
                        golden: "Ilimitado (até 30 alunos)",
                        goldenHighlight: true,
                        empresa: "Liberado para Professores",
                        publico: "Liberado para toda a Rede",
                      },
                      {
                        feature: "Relatório Biopsicossocial",
                        standard: "Não disponível",
                        standardMuted: true,
                        golden: "Não disponível",
                        goldenMuted: true,
                        empresa: "Psicólogo e/ou Psicopedagogo",
                        empresaBlue: true,
                        publico: "Completo (3 Profissionais)",
                        publicoGreen: true,
                      },
                      {
                        feature: "Módulo de Assistente Social",
                        standard: "—",
                        standardMuted: true,
                        golden: "—",
                        goldenMuted: true,
                        empresa: "Não incluído",
                        empresaMuted: true,
                        publico: "Obrigatório e Integrado",
                        publicoGreen: true,
                      },
                    ].map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-brand-ice/60 transition-colors"
                      >
                        <td className="py-3.5 px-5 font-medium text-brand-navy">
                          {row.feature}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-center ${
                            row.standardMuted ? "text-slate-400" : ""
                          }`}
                        >
                          {row.standard}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-center bg-brand-orange/5 ${
                            row.goldenHighlight
                              ? "font-bold text-brand-link"
                              : row.goldenMuted
                              ? "text-slate-400"
                              : "font-semibold"
                          }`}
                        >
                          {row.golden}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-center ${
                            row.empresaBlue
                              ? "font-medium text-blue-700"
                              : row.empresaMuted
                              ? "text-slate-400"
                              : ""
                          }`}
                        >
                          {row.empresa}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-center ${
                            row.publicoGreen
                              ? "font-semibold text-emerald-700"
                              : ""
                          }`}
                        >
                          {row.publico}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ECOSSISTEMA DIGITAL DE INCLUSÃO — BENTO GRID LIMPO (INSPIRADO NA IMAGEM 2) */}
      <section
        id="ecossistema"
        className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight">
              Um ecossistema digital de inclusão:{" "}
              <span className="text-brand-orange">tudo em um só lugar.</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Do Estudo de Caso ao acompanhamento contínuo, cada módulo conversa
              entre si sem retrabalho.
            </p>
          </RevealOnScroll>

          {/* GRADE BENTO COM TILES PERIFÉRICOS DISCRETOS + 4 PILARES CENTRAIS */}
          <div className="relative">
            {/* Faixa superior de micro-recursos sutis (desktop) */}
            <div className="hidden lg:grid grid-cols-6 gap-px bg-slate-100 border border-slate-100 rounded-t-3xl overflow-hidden opacity-75">
              {[
                { icon: Users, label: "Turmas e Alunos" },
                { icon: ClipboardCheck, label: "Histórico" },
                { icon: Compass, label: "Avaliação BNCC" },
                { icon: Target, label: "Metas do Plano" },
                { icon: BookMarked, label: "Adaptações" },
                { icon: UserCheck, label: "Equipe AEE" },
              ].map((tile, idx) => {
                const Icon = tile.icon;
                return (
                  <div
                    key={idx}
                    className="group bg-white py-5 px-3 flex flex-col items-center justify-center gap-2 text-center transition-colors duration-300 hover:bg-brand-ice/70"
                  >
                    <Icon className="h-4 w-4 text-slate-400 transition-all duration-300 group-hover:text-brand-orange group-hover:scale-110" />
                    <span className="text-[11px] font-medium text-slate-500 transition-colors group-hover:text-brand-navy">
                      {tile.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 4 PILARES PRINCIPAIS EM 2x2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-px lg:bg-slate-100 lg:border-x lg:border-slate-100">
              {/* Pilar 1: Compreender */}
              <RevealOnScroll delayMs={40} direction="scale">
                <div className="group h-full bg-sky-50/55 hover:bg-sky-50/90 transition-colors duration-300 p-7 sm:p-9 rounded-3xl lg:rounded-none flex flex-col justify-between gap-6">
                  {/* Mockup minimalista */}
                  <div className="bg-white rounded-2xl p-5 shadow-[0_8px_24px_rgba(17,30,66,0.05)] border border-slate-100 transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_16px_36px_rgba(17,30,66,0.09)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
                        Estudo de Caso
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Decreto 12.773
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-2.5 w-3/4 rounded-full bg-slate-100" />
                      <div className="h-2.5 w-full rounded-full bg-slate-100" />
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <div className="h-7 rounded-lg bg-sky-50 border border-sky-100 transition-transform duration-300 group-hover:scale-[1.03]" />
                        <div className="h-7 rounded-lg bg-brand-ice border border-slate-100 transition-transform duration-300 delay-75 group-hover:scale-[1.03]" />
                        <div className="h-7 rounded-lg bg-brand-ice border border-slate-100 transition-transform duration-300 delay-150 group-hover:scale-[1.03]" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-sky-700 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-brand-navy">
                          Compreender
                        </h3>
                        <p className="text-xs text-slate-600">
                          Estudo de Caso estruturado com potencialidades e
                          barreiras.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>

              {/* Pilar 2: Planejar */}
              <RevealOnScroll delayMs={100} direction="scale">
                <div className="group h-full bg-orange-50/55 hover:bg-orange-50/90 transition-colors duration-300 p-7 sm:p-9 rounded-3xl lg:rounded-none flex flex-col justify-between gap-6">
                  <div className="bg-white rounded-2xl p-5 shadow-[0_8px_24px_rgba(17,30,66,0.05)] border border-slate-100 transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_16px_36px_rgba(255,118,35,0.12)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-brand-link bg-brand-orange/15 px-2.5 py-0.5 rounded-full">
                        PEI & BNCC
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Metas claras
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 transition-transform duration-300 group-hover:translate-x-1"
                        >
                          <span className="h-4 w-4 rounded-full bg-brand-orange/20 text-brand-link flex items-center justify-center text-[10px] font-bold">
                            {i}
                          </span>
                          <div className="h-2.5 flex-1 rounded-full bg-slate-100" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-orange transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-brand-navy">
                        Planejar
                      </h3>
                      <p className="text-xs text-slate-600">
                        PEI nascido do Estudo de Caso com habilidades da BNCC.
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>

              {/* Pilar 3: Ensinar */}
              <RevealOnScroll delayMs={140} direction="scale">
                <div className="group h-full bg-emerald-50/55 hover:bg-emerald-50/90 transition-colors duration-300 p-7 sm:p-9 rounded-3xl lg:rounded-none flex flex-col justify-between gap-6">
                  <div className="bg-white rounded-2xl p-5 shadow-[0_8px_24px_rgba(17,30,66,0.05)] border border-slate-100 transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_16px_36px_rgba(16,185,129,0.10)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        PAEE & Atividades
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Sala de AEE
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-brand-ice/80 px-3 py-2 rounded-xl text-xs text-brand-navy font-medium transition-transform duration-300 group-hover:translate-x-1">
                        <span>Adaptação com apoio visual</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div className="flex items-center justify-between bg-brand-ice/60 px-3 py-2 rounded-xl text-xs text-slate-600 transition-transform duration-300 delay-75 group-hover:translate-x-1">
                        <span>Cronograma semanal de AEE</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-700 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <FileCheck2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-brand-navy">
                        Ensinar
                      </h3>
                      <p className="text-xs text-slate-600">
                        PAEE completo e geração de atividades adaptadas por IA.
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>

              {/* Pilar 4: Acompanhar */}
              <RevealOnScroll delayMs={180} direction="scale">
                <div className="group h-full bg-brand-ice/90 hover:bg-brand-ice transition-colors duration-300 p-7 sm:p-9 rounded-3xl lg:rounded-none flex flex-col justify-between gap-6">
                  <div className="bg-white rounded-2xl p-5 shadow-[0_8px_24px_rgba(17,30,66,0.05)] border border-slate-100 transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_16px_36px_rgba(17,30,66,0.09)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-brand-navy bg-slate-100 px-2.5 py-0.5 rounded-full">
                        Evolução & Biopsicossocial
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Escolas/Redes
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Autonomia</span>
                          <span className="font-semibold text-brand-navy">
                            78%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-[78%] rounded-full bg-brand-navy transition-all duration-500 group-hover:w-[86%]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Metas BNCC</span>
                          <span className="font-semibold text-brand-link">
                            91%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-[91%] rounded-full bg-brand-orange transition-all duration-500 group-hover:w-[96%]" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-navy transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <BarChart3 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-brand-navy">
                        Acompanhar
                      </h3>
                      <p className="text-xs text-slate-600">
                        Indicadores, PDF com QR Code e Biopsicossocial para
                        instituições.
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            </div>

            {/* Faixa inferior de micro-recursos sutis (desktop) */}
            <div className="hidden lg:grid grid-cols-6 gap-px bg-slate-100 border border-slate-100 rounded-b-3xl overflow-hidden opacity-75">
              {[
                { icon: QrCode, label: "Validação QR Code" },
                { icon: ShieldCheck, label: "CARS & M-CHAT" },
                { icon: FileText, label: "Escala SNAP-IV" },
                { icon: Award, label: "PDF Oficial" },
                { icon: Building2, label: "Painel Escolar" },
                { icon: Landmark, label: "Gestão em Rede" },
              ].map((tile, idx) => {
                const Icon = tile.icon;
                return (
                  <div
                    key={idx}
                    className="group bg-white py-5 px-3 flex flex-col items-center justify-center gap-2 text-center transition-colors duration-300 hover:bg-brand-ice/70"
                  >
                    <Icon className="h-4 w-4 text-slate-400 transition-all duration-300 group-hover:text-brand-orange group-hover:scale-110" />
                    <span className="text-[11px] font-medium text-slate-500 transition-colors group-hover:text-brand-navy">
                      {tile.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* IA TRANSPARENTE — "A INTELIGÊNCIA SINGULAR SUGERE. O PROFESSOR DECIDE." (IMAGEM 3) */}
      <section
        id="ia-especializada"
        className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white via-brand-ice/60 to-white scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto">
          <RevealOnScroll className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-brand-navy">
              A Inteligência Singular sugere.
              <span className="block font-normal text-slate-500 mt-1">
                O professor decide.
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto pt-1">
              Diferente de IAs genéricas que inventam dados, cada sugestão nasce
              do Estudo de Caso real do estudante.
            </p>
          </RevealOnScroll>

          {/* Seletor rápido de exemplos */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {AI_EXAMPLES.map((example, idx) => (
              <button
                key={example.id}
                type="button"
                onClick={() => setActiveAiExample(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeAiExample === idx
                    ? "bg-brand-navy text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-brand-navy/30"
                }`}
              >
                {example.label}
              </button>
            ))}
          </div>

          {/* Card central elevado estilo Vinculoo com cascata animada */}
          <RevealOnScroll delayMs={80} direction="scale" className="mt-6 max-w-xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_20px_50px_rgba(17,30,66,0.08)] hover:shadow-[0_24px_60px_rgba(17,30,66,0.12)] transition-shadow duration-300 overflow-hidden">
              <div className="p-6 pb-5 border-b border-slate-100 flex items-center justify-between gap-4">
                <p
                  key={`prompt-${currentAi.id}`}
                  className="animate-step-cascade text-sm sm:text-base font-medium text-brand-navy"
                >
                  {currentAi.prompt}
                </p>
                <div className="h-10 w-10 rounded-full bg-brand-orange text-brand-navy flex items-center justify-center shrink-0 shadow-sm ring-4 ring-brand-orange/15">
                  <Sparkles className="h-4 w-4 animate-spin [animation-duration:8s]" />
                </div>
              </div>
              <div
                key={`steps-${currentAi.id}`}
                className="p-6 pt-5 space-y-3.5 bg-slate-50/40"
              >
                {currentAi.steps.map((step, idx) => {
                  const isLast = idx === currentAi.steps.length - 1;
                  return (
                    <div
                      key={idx}
                      style={{ animationDelay: `${idx * 85}ms` }}
                      className="animate-step-cascade flex items-start gap-3 text-xs sm:text-sm"
                    >
                      <span
                        className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                          isLast
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200/80 text-slate-600"
                        }`}
                      >
                        {isLast ? <Check className="h-3 w-3" /> : idx + 1}
                      </span>
                      <span
                        className={
                          isLast
                            ? "font-semibold text-brand-navy"
                            : "text-slate-600"
                        }
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </RevealOnScroll>

          {/* O que ela devolve para o professor */}
          <div className="mt-16 text-center">
            <h3 className="text-2xl sm:text-3xl font-bold text-brand-navy tracking-tight">
              O que ela devolve para o professor.
            </h3>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
              <div className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-lg hover:border-brand-orange/40 hover:-translate-y-1.5 transition-all duration-300">
                <p className="text-xs font-semibold text-slate-400">Meta 1</p>
                <div className="mt-3 space-y-2">
                  <div className="h-2 w-full rounded-full bg-slate-100" />
                  <div className="h-2 w-3/4 rounded-full bg-slate-100" />
                </div>
                <div className="mt-5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[68%] bg-brand-orange rounded-full transition-all duration-500 group-hover:w-[82%]" />
                  </div>
                  <span className="text-[11px] font-bold text-brand-navy">
                    68%
                  </span>
                </div>
              </div>

              <div className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-lg hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300">
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-navy">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                  <span>Apoio visual na carteira</span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-5/6 rounded-full bg-slate-100" />
                  <div className="h-2 w-2/3 rounded-full bg-slate-100" />
                </div>
              </div>

              <div className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-lg hover:border-brand-orange/40 hover:-translate-y-1.5 transition-all duration-300">
                <p className="text-xs text-brand-navy font-medium">
                  <span className="bg-brand-orange/20 px-1.5 py-0.5 rounded font-semibold transition-colors group-hover:bg-brand-orange/35">
                    Calcule
                  </span>{" "}
                  a área do quadrado
                </p>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-full rounded-full bg-slate-100" />
                  <div className="h-2 w-1/2 rounded-full bg-slate-100" />
                </div>
              </div>

              <div className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-lg hover:border-brand-navy/30 hover:-translate-y-1.5 transition-all duration-300">
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-navy">
                  <QrCode className="h-4 w-4 text-brand-orange shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
                  <span>PDF oficial + QR Code</span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-4/5 rounded-full bg-slate-100" />
                  <div className="h-2 w-3/5 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>
          </div>

          {/* Barra enxuta de economia de tempo */}
          <RevealOnScroll
            delayMs={100}
            className="mt-10 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-slate-400">Manual tradicional</p>
                <p className="text-base sm:text-lg font-bold text-slate-400 line-through">
                  30 horas/mês
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-brand-orange shrink-0" />
              <div className="text-center sm:text-left">
                <p className="text-xs text-brand-link font-semibold">
                  Com o Singular System
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-brand-navy">
                  30 minutos/mês
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md text-center md:text-right">
              Menos finais de semana com papelada do AEE e total segurança
              perante a coordenação e a Secretaria.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* BÔNUS EXCLUSIVOS (ESTÉTICA CLARA E LIMPA) */}
      <section
        id="bonus-exclusivos"
        className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-100 scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-link">
              <Gift className="h-3.5 w-3.5 text-brand-orange" />
              Bônus para Assinantes
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-brand-navy tracking-tight">
              Formação prática incluída na sua assinatura
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              No plano anual ou pagamento à vista, sua conta destrava materiais
              exclusivos de capacitação em AEE.
            </p>
          </RevealOnScroll>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <RevealOnScroll delayMs={40} className="h-full">
              <div className="group h-full bg-brand-ice/60 rounded-3xl border border-slate-200/70 p-7 flex flex-col justify-between hover:bg-white hover:border-brand-orange/40 hover:-translate-y-2 hover:shadow-xl transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-brand-orange/15 text-brand-link flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    À vista ou Anual
                  </p>
                  <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-link transition-colors">
                    Curso na Plataforma Astra
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Capacitação prática passo a passo para estruturar Estudos de
                    Caso, PEI e PAEE com segurança técnica.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-200/70 text-xs font-semibold text-brand-navy">
                  100% Gratuito pós-assinatura
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100} className="h-full">
              <div className="group h-full bg-brand-ice/60 rounded-3xl border border-slate-200/70 p-7 flex flex-col justify-between hover:bg-white hover:border-brand-orange/40 hover:-translate-y-2 hover:shadow-xl transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-brand-orange/15 text-brand-link flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-link">
                    Exclusivo Anual
                  </p>
                  <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-link transition-colors">
                    E-book Prático de AEE
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Modelos comentados e guia objetivo do Decreto 12.773/2025
                    pronto para download imediato na sua conta.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-200/70 text-xs font-semibold text-brand-navy">
                  Incluso no plano anual
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={160} className="h-full">
              <div className="group h-full bg-brand-ice/60 rounded-3xl border border-slate-200/70 p-7 flex flex-col justify-between hover:bg-white hover:border-brand-orange/40 hover:-translate-y-2 hover:shadow-xl transition-all duration-300">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-brand-orange/15 text-brand-link flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    Indique & Ganhe
                  </p>
                  <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-link transition-colors">
                    Descontos entre Professores
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    1 indicação: <strong>25% OFF</strong> • 3 indicações:{" "}
                    <strong>1 mês grátis</strong> • 5 indicações:{" "}
                    <strong>50% OFF</strong> na mensalidade.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-200/70 text-xs font-semibold text-brand-navy">
                  Benefício cumulativo para assinantes
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* FAQ MINIMALISTA */}
      <section
        id="faq"
        className="py-20 px-4 sm:px-6 lg:px-8 bg-brand-ice/50 border-t border-slate-100 scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto">
          <RevealOnScroll className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-link">
              Dúvidas Frequentes
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-navy">
              Perguntas sobre Planos e Acessos
            </h2>
          </RevealOnScroll>

          <RevealOnScroll delayMs={80}>
            <Accordion
              type="single"
              collapsible
              className="bg-white rounded-3xl border border-slate-200/80 px-6 divide-y divide-slate-100 shadow-sm"
            >
              <AccordionItem value="item-1" className="border-none">
                <AccordionTrigger className="text-left font-semibold text-brand-navy hover:text-brand-link hover:no-underline py-5 text-sm sm:text-base">
                  Na modalidade Professor (Standard ou Golden), eu mesmo
                  cadastro meus alunos?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-sm leading-relaxed pb-5">
                  Sim! Tanto no plano <strong>Standard (Pró)</strong> quanto no{" "}
                  <strong>Golden (Especialista)</strong>, você recebe um login
                  individual com total autonomia para cadastrar seus alunos e
                  gerar Estudo de Caso, PEI e PAEE sem depender de gestor ou
                  secretaria.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="border-none">
                <AccordionTrigger className="text-left font-semibold text-brand-navy hover:text-brand-link hover:no-underline py-5 text-sm sm:text-base">
                  Por que o Relatório Biopsicossocial não aparece nos planos de
                  Professor?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-sm leading-relaxed pb-5">
                  O Relatório Biopsicossocial exige assinatura de equipe
                  multiprofissional (Psicologia, Psicopedagogia e/ou Serviço
                  Social). Por isso, fica habilitado exclusivamente no{" "}
                  <strong>Módulo Empresa (Colégios/Clínicas)</strong> e no{" "}
                  <strong>Módulo Público (Redes Públicas/Estado)</strong>.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="border-none">
                <AccordionTrigger className="text-left font-semibold text-brand-navy hover:text-brand-link hover:no-underline py-5 text-sm sm:text-base">
                  Como funciona a liberação de senhas para Escolas e Redes
                  Públicas?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-sm leading-relaxed pb-5">
                  Após a contratação institucional, a escola ou secretaria
                  informa a equipe (Administrativo, Professores, Psicólogos,
                  Psicopedagogos e, na rede pública, Secretário e Assistentes
                  Sociais). Liberamos as credenciais nominais e o perfil
                  Administrativo gerencia unidades, alunos e vínculos.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="border-none">
                <AccordionTrigger className="text-left font-semibold text-brand-navy hover:text-brand-link hover:no-underline py-5 text-sm sm:text-base">
                  Como recebo o Curso na Plataforma Astra e o E-book de bônus?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-sm leading-relaxed pb-5">
                  Assim que o pagamento é confirmado (à vista para o Curso na
                  Plataforma Astra, ou assinatura Anual para o Curso Astra +
                  E-book), você recebe automaticamente no e-mail de boas-vindas
                  as credenciais de acesso e o link de download.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="border-none">
                <AccordionTrigger className="text-left font-semibold text-brand-navy hover:text-brand-link hover:no-underline py-5 text-sm sm:text-base">
                  Os documentos gerados seguem o Decreto 12.773/2025?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-sm leading-relaxed pb-5">
                  Sim. Toda a plataforma foi desenhada para que o PEI e o PAEE
                  nasçam do Estudo de Caso e contemplem a avaliação curricular
                  da BNCC, garantindo respaldo técnico perante a coordenação e
                  as Secretarias de Educação.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </RevealOnScroll>
        </div>
      </section>

      {/* FOOTER LIMPO */}
      <footer className="bg-brand-navy text-white pt-14 pb-10 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-2 space-y-4">
              <BrandLogo bg="dark" width={165} />
              <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
                Singular System — Plataforma de Educação Especial e Inclusiva.
                Menos tempo com papelada, mais tempo com o aluno.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-bold text-brand-orange uppercase text-xs tracking-wider">
                Planos e Recursos
              </p>
              <ul className="space-y-2 text-slate-300 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPlans("professor")}
                    className="hover:text-brand-orange transition-colors"
                  >
                    Planos Standard & Golden (Professor)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPlans("institucional")}
                    className="hover:text-brand-orange transition-colors"
                  >
                    Colégios, Clínicas & Redes Públicas
                  </button>
                </li>
                <li>
                  <Link
                    href="/validar"
                    className="hover:text-brand-orange transition-colors"
                  >
                    Validar Documento por QR Code
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-bold text-brand-orange uppercase text-xs tracking-wider">
                Área do Assinante
              </p>
              <ul className="space-y-2 text-slate-300 text-xs sm:text-sm">
                <li>
                  <Link
                    href="/login"
                    className="hover:text-brand-orange transition-colors"
                  >
                    Entrar no Sistema
                  </Link>
                </li>
                <li>
                  <Link
                    href="/recuperar-senha"
                    className="hover:text-brand-orange transition-colors"
                  >
                    Recuperar Senha
                  </Link>
                </li>
                <li>
                  <Link
                    href="/termo"
                    className="hover:text-brand-orange transition-colors"
                  >
                    Termos de Uso e LGPD
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} Singular System. Todos os direitos
              reservados.
            </p>
            <p>Cada forma de aprender é Singular.</p>
          </div>
        </div>
      </footer>

      {/* MODAL DE CONTRATAÇÃO / CHECKOUT / ORÇAMENTO */}
      <Dialog
        open={modalState.open}
        onOpenChange={(open) => setModalState((prev) => ({ ...prev, open }))}
      >
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <Badge className="w-fit mb-2 bg-brand-orange/15 text-brand-link border-brand-orange/30">
              {modalState.category === "professor"
                ? "Assinatura Individual • Garantia de 7 dias"
                : "Cotação de Múltiplas Senhas"}
            </Badge>
            <DialogTitle className="text-xl text-brand-navy">
              {modalState.planName}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-slate-600">
              {modalState.planSubtitle} —{" "}
              <strong className="text-brand-navy">
                {modalState.priceText}
              </strong>
            </DialogDescription>
          </DialogHeader>

          {!submittedLead ? (
            <form onSubmit={handleLeadSubmit} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="lead-name">Nome Completo</Label>
                <Input
                  id="lead-name"
                  required
                  placeholder="Ex: Profª. Maria Clara"
                  value={leadForm.name}
                  onChange={(e) =>
                    setLeadForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="lead-email">Melhor E-mail</Label>
                  <Input
                    id="lead-email"
                    type="email"
                    required
                    placeholder="seu.email@exemplo.com"
                    value={leadForm.email}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lead-phone">WhatsApp</Label>
                  <Input
                    id="lead-phone"
                    type="tel"
                    required
                    placeholder="(00) 90000-0000"
                    value={leadForm.phone}
                    onChange={(e) =>
                      setLeadForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {modalState.category === "institucional" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="lead-org">
                      Nome da Escola ou Secretaria
                    </Label>
                    <Input
                      id="lead-org"
                      required
                      placeholder="Ex: Colégio Singular / SEC Municipal"
                      value={leadForm.organization}
                      onChange={(e) =>
                        setLeadForm((prev) => ({
                          ...prev,
                          organization: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lead-count">
                      Qtd. estimada de senhas
                    </Label>
                    <Input
                      id="lead-count"
                      required
                      placeholder="Ex: 15 professores, 2 psicólogos"
                      value={leadForm.professionalsCount}
                      onChange={(e) =>
                        setLeadForm((prev) => ({
                          ...prev,
                          professionalsCount: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {modalState.category === "professor" && (
                <div className="bg-brand-ice p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                  <p className="font-semibold text-brand-navy flex items-center gap-1.5">
                    <Gift className="h-4 w-4 text-brand-orange" />
                    Bônus vinculados à sua escolha:
                  </p>
                  <p>
                    • Acesso imediato ao login individual com cadastro autônomo
                    de alunos.
                  </p>
                  <p>
                    • Pagamento à vista ou anual libera o{" "}
                    <strong>Curso na Plataforma Astra</strong> +{" "}
                    <strong>E-book de AEE</strong>.
                  </p>
                </div>
              )}

              <DialogFooter className="pt-2 flex flex-col sm:flex-row gap-2">
                {modalState.category === "professor" ? (
                  <Button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-bold"
                  >
                    Prosseguir para Assinatura
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-bold"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Solicitar Liberação de Senhas
                  </Button>
                )}
              </DialogFooter>
            </form>
          ) : (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <Check className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-lg text-brand-navy">
                  Solicitação registrada com sucesso!
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  {modalState.category === "professor"
                    ? "Nossa equipe recebeu seus dados para auxiliar na contratação do seu plano."
                    : "Nossa equipe comercial recebeu os dados da sua instituição para dimensionar a quantidade exata de senhas."}
                </p>
              </div>
              <div className="flex justify-center gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    setModalState((prev) => ({ ...prev, open: false }))
                  }
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* BOTÃO FLUTUANTE DISCRETO DE VOLTAR AO TOPO */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Voltar ao início da página"
        title="Voltar ao topo"
        className={`fixed bottom-6 right-5 z-40 h-10 w-10 rounded-full bg-brand-navy/90 text-white border border-white/15 shadow-md backdrop-blur-sm flex items-center justify-center transition-all duration-300 hover:bg-brand-orange hover:text-brand-navy hover:scale-105 ${
          showBackToTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
