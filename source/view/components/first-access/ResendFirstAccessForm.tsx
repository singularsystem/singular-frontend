"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  firstAccessRepository,
  type IFirstAccessRepository,
} from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";

export interface ResendFirstAccessFormProps {
  initialEmail?: string | null;
  repository?: Pick<IFirstAccessRepository, "resendFirstAccess">;
  submitLabel?: string;
}

export function ResendFirstAccessForm({
  initialEmail,
  repository = firstAccessRepository,
  submitLabel = "Solicitar novo link",
}: ResendFirstAccessFormProps) {
  const [email, setEmail] = useState(initialEmail ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "rate-limited" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await repository.resendFirstAccess({ email });
      setFeedback({
        type: result.outcome,
        message: result.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="resend-first-access-email" className="text-brand-navy">
          E-mail da sua compra
        </Label>
        <Input
          id="resend-first-access-email"
          type="email"
          placeholder="seu.email@exemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isSubmitting}
          required
          autoComplete="email"
        />
      </div>

      {feedback && feedback.type === "success" && (
        <Alert className="border-emerald-200 bg-emerald-50">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <AlertTitle className="text-emerald-900">Pedido recebido</AlertTitle>
          <AlertDescription className="text-emerald-800">
            {feedback.message}
          </AlertDescription>
        </Alert>
      )}

      {feedback && feedback.type !== "success" && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>
            {feedback.type === "rate-limited"
              ? "Limite de solicitações atingido"
              : "Não foi possível concluir o pedido"}
          </AlertTitle>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || email.trim().length === 0}
        className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
      >
        <Mail className="mr-2 h-4 w-4" />
        {isSubmitting ? "Enviando..." : submitLabel}
      </Button>
    </form>
  );
}
