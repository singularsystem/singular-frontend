"use client";

import { ExternalLink, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import {
  buildSupportMailto,
  getSubscriptionInfo,
  REFUND_URL,
  type SubscriptionTone,
} from "@/source/view-model/plan/subscriptionInfo";

const TONE_DOT: Record<SubscriptionTone, string> = {
  success: "bg-green-500",
  warning: "bg-yellow-500",
  danger: "bg-red-500",
  neutral: "bg-slate-400",
};

export function SubscriptionSection() {
  const { user } = useAuth();

  const info = getSubscriptionInfo({
    planType: user?.planType,
    planStatus: user?.planStatus,
    planEndDate: user?.planEndDate,
  });

  if (!user || !info.visible) return null;

  const isExternalRefundUrl = REFUND_URL.startsWith("https://");

  return (
    <Card data-testid="subscription-section" className="h-full">
      <CardHeader>
        <CardTitle>Minha assinatura</CardTitle>
        <CardDescription>Plano contratado e como cancelar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-brand-navy">Plano</p>
          <p className="text-sm text-muted-foreground">{info.planLabel}</p>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium text-brand-navy">Situação</p>
          <div className="flex items-center">
            <div
              className={`h-2 w-2 rounded-full mr-2 ${TONE_DOT[info.statusTone]}`}
            ></div>
            <p className="text-sm text-muted-foreground">{info.statusLabel}</p>
          </div>
        </div>

        {info.dateLabel && info.dateValue && (
          <div className="space-y-1">
            <p className="text-sm font-medium text-brand-navy">
              {info.dateLabel}
            </p>
            <p className="text-sm text-muted-foreground">{info.dateValue}</p>
          </div>
        )}

        <div className="rounded-md bg-slate-50 p-3 text-sm text-muted-foreground">
          Você tem até 7 dias após a compra para cancelar e receber o valor de
          volta. Depois desse prazo, o cancelamento evita novas cobranças, e o
          acesso segue até o fim do período já pago.
        </div>

        <div className="flex flex-col gap-2">
          <Button
            asChild
            className="w-full bg-brand-orange text-brand-navy hover:bg-brand-orange-dark"
          >
            {isExternalRefundUrl ? (
              <a href={REFUND_URL} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                Cancelar ou pedir reembolso (até 7 dias)
              </a>
            ) : (
              <a href={REFUND_URL}>
                <Mail className="h-4 w-4" />
                Solicitar cancelamento ou reembolso (até 7 dias)
              </a>
            )}
          </Button>
          <Button asChild variant="outline" className="w-full">
            <a href={buildSupportMailto()}>
              <Mail className="h-4 w-4" />
              Falar com o suporte
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
