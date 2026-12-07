"use client";
export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCheckoutReturnViewModel } from "@/source/view-model/checkout-retorno/useCheckoutReturnViewModel";

export default function CheckoutRetornoPage() {
  const { initialized, status, attempt, maxAttempts, planName, retry } =
    useCheckoutReturnViewModel();

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-lg border-brand-navy/10 shadow-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold text-brand-navy">
            {status === "changed"
              ? "Plano atualizado com sucesso!"
              : status === "exhausted"
                ? "Confirmação em andamento"
                : status === "no-record"
                  ? "Status da sua assinatura"
                  : "Confirmando seu pagamento"}
          </CardTitle>
          <CardDescription className="text-slate-600">
            {status === "changed"
              ? "Os novos recursos já estão disponíveis na sua conta."
              : status === "exhausted"
                ? "A confirmação do pagamento pode levar alguns minutos."
                : status === "no-record"
                  ? "Consultamos o status atual da sua assinatura na Singular System."
                  : "Estamos aguardando a confirmação automática do pagamento."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {(!initialized || status === "polling") && (
            <div className="space-y-4" aria-live="polite">
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4 mx-auto" />
                <Skeleton className="h-4 w-1/2 mx-auto" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
              <p className="text-center text-sm font-medium text-brand-navy">
                Verificando atualização do plano (tentativa {attempt} de{" "}
                {maxAttempts})
              </p>
            </div>
          )}

          {initialized && status === "changed" && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="rounded-xl bg-brand-ice p-4 border border-brand-navy/10">
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Plano ativo agora
                </p>
                <p className="mt-1 text-xl font-bold text-brand-navy">
                  Plano {planName}
                </p>
              </div>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/dashboard">Ir para o Dashboard</Link>
              </Button>
            </div>
          )}

          {initialized && status === "exhausted" && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-orange/20 text-brand-navy">
                <Clock className="h-8 w-8" />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                A confirmação do pagamento pode levar alguns minutos. Assim que
                o pagamento for aprovado, seu plano será atualizado
                automaticamente.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  type="button"
                  onClick={retry}
                  className="bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Verificar novamente
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-brand-navy/20 text-brand-navy"
                >
                  <Link href="/dashboard">Voltar ao Dashboard</Link>
                </Button>
              </div>
            </div>
          )}

          {initialized && status === "no-record" && (
            <div className="space-y-5 text-center">
              <div className="rounded-xl bg-brand-ice p-4 border border-brand-navy/10">
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Plano atual
                </p>
                <p className="mt-1 text-xl font-bold text-brand-navy">
                  Plano {planName}
                </p>
              </div>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/dashboard">Ir para o Dashboard</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
