"use client";
export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForgotPasswordViewModel } from "@/source/view-model/password-reset/useForgotPasswordViewModel";

export default function RecuperarSenhaPage() {
  const { email, setEmail, isSubmitting, feedback, submit } =
    useForgotPasswordViewModel();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-ice p-4">
      <Card className="w-full max-w-md border-brand-navy/10 shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <BrandLogo bg="light" width={180} priority />
          </div>
          <CardTitle className="text-2xl font-bold text-brand-navy">
            Recuperação de senha
          </CardTitle>
          <CardDescription className="text-slate-600">
            Informe o e-mail da sua conta para receber um link de redefinição de
            senha da Singular System.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-brand-navy">
                E-mail
              </Label>
              <Input
                id="email"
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
                <AlertTitle className="text-emerald-900">
                  Pedido enviado
                </AlertTitle>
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
              {isSubmitting ? "Enviando..." : "Enviar link de redefinição"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-3">
          <Button variant="link" asChild>
            <Link
              href="/login"
              className="flex items-center text-brand-link font-medium"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o login
            </Link>
          </Button>
          <p className="text-center text-xs text-slate-500">
            © {new Date().getFullYear()} Singular System
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
