"use client";
export const dynamic = "force-dynamic";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PASSWORD_RULE_LABELS,
  validatePasswordRule,
} from "@/source/view-model/first-access/validatePasswordRule";
import type { PasswordRuleId } from "@/source/model/entities/first-access/FirstAccessTypes";
import { useResetPasswordViewModel } from "@/source/view-model/password-reset/useResetPasswordViewModel";

const ALL_RULES: PasswordRuleId[] = [
  "minLength",
  "digit",
  "lowercase",
  "nonAlphanumeric",
];

function RedefinirSenhaContent() {
  const {
    linkStatus,
    linkEmail,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    failedRules,
    showPasswordMismatchError,
    canSubmit,
    submission,
    statusMessage,
    handleSubmit,
  } = useResetPasswordViewModel();

  const [showPassword, setShowPassword] = useState(false);

  const strength = useMemo(() => {
    if (!newPassword) return 0;
    const { failedRules: immediateFailed } = validatePasswordRule(newPassword);
    const passed = ALL_RULES.length - immediateFailed.length;
    return Math.round((passed / ALL_RULES.length) * 100);
  }, [newPassword]);

  const strengthLabel =
    strength <= 25
      ? "Fraca"
      : strength <= 50
        ? "Média"
        : strength <= 75
          ? "Boa"
          : "Forte";

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmit();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-ice p-4">
      <Card className="w-full max-w-md border-brand-navy/10 shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <BrandLogo bg="light" width={180} priority />
          </div>
          <CardTitle className="text-2xl font-bold text-brand-navy">
            {submission === "success" ? "Senha redefinida" : "Redefinir senha"}
          </CardTitle>
          <CardDescription className="text-slate-600">
            {submission === "success"
              ? "Sua nova senha na Singular System foi salva com sucesso."
              : linkStatus === "complete"
                ? "Crie uma nova senha segura para acessar sua conta."
                : "Não encontramos um link válido para redefinir sua senha."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {linkStatus === "incomplete" && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Link incompleto</AlertTitle>
                <AlertDescription>
                  O endereço aberto está incompleto. Solicite um novo link de
                  redefinição de senha para continuar.
                </AlertDescription>
              </Alert>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/recuperar-senha">Solicitar novo link</Link>
              </Button>
            </div>
          )}

          {linkStatus === "absent" && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Link ausente</AlertTitle>
                <AlertDescription>
                  Nenhum link de redefinição foi encontrado. Solicite um novo
                  e-mail de recuperação para definir uma nova senha.
                </AlertDescription>
              </Alert>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/recuperar-senha">Solicitar novo link</Link>
              </Button>
            </div>
          )}

          {linkStatus === "complete" && submission === "token-invalid" && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Link inválido ou expirado</AlertTitle>
                <AlertDescription>
                  {statusMessage ??
                    "Este link de redefinição expirou ou já foi utilizado. Solicite um novo link."}
                </AlertDescription>
              </Alert>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/recuperar-senha">Solicitar novo link</Link>
              </Button>
            </div>
          )}

          {linkStatus === "complete" && submission === "success" && (
            <div className="space-y-4">
              <Alert className="border-emerald-200 bg-emerald-50">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <AlertTitle className="text-emerald-900">
                  Senha alterada com sucesso!
                </AlertTitle>
                <AlertDescription className="text-emerald-800">
                  Redirecionando você para a tela de login...
                </AlertDescription>
              </Alert>
              <Button
                asChild
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
              >
                <Link href="/login">Ir para o login</Link>
              </Button>
            </div>
          )}

          {linkStatus === "complete" &&
            submission !== "token-invalid" &&
            submission !== "success" && (
              <form onSubmit={onFormSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email" className="text-brand-navy">
                    E-mail da conta
                  </Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={linkEmail ?? ""}
                    readOnly
                    disabled
                    className="bg-slate-100 text-brand-navy"
                  />
                </div>

                {statusMessage &&
                  (submission === "password-error" ||
                    submission === "network-error") && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>
                        {submission === "network-error"
                          ? "Falha temporária"
                          : "Não foi possível redefinir a senha"}
                      </AlertTitle>
                      <AlertDescription>{statusMessage}</AlertDescription>
                    </Alert>
                  )}

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-brand-navy">
                    Nova senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pr-10"
                      autoComplete="new-password"
                      disabled={submission === "submitting"}
                      required
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Ocultar senha" : "Mostrar senha"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-navy"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {newPassword.length > 0 && (
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>Força da senha: {strengthLabel}</span>
                        <span>{strength}%</span>
                      </div>
                      <Progress value={strength} className="h-1.5" />
                      <ul className="space-y-1 text-xs">
                        {ALL_RULES.map((rule) => {
                          const violated = failedRules.includes(rule);
                          return (
                            <li
                              key={rule}
                              className={`flex items-center gap-1.5 ${
                                violated
                                  ? "text-destructive"
                                  : "text-emerald-700"
                              }`}
                            >
                              {violated ? (
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              )}
                              <span>{PASSWORD_RULE_LABELS[rule]}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-brand-navy">
                    Confirmar nova senha
                  </Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={submission === "submitting"}
                    required
                  />
                  {showPasswordMismatchError && (
                    <p className="text-xs text-destructive">
                      As senhas não coincidem.
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
                >
                  {submission === "submitting"
                    ? "Redefinindo..."
                    : "Redefinir senha"}
                </Button>
              </form>
            )}
        </CardContent>

        <CardFooter className="flex flex-col space-y-3">
          <Button variant="link" asChild>
            <Link
              href="/login"
              className="flex items-center text-brand-link font-medium"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Ir para o login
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

function RedefinirSenhaFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-ice p-4">
      <Card className="w-full max-w-md border-brand-navy/10 shadow-md">
        <CardHeader className="space-y-3">
          <Skeleton className="h-10 w-44 mx-auto" />
          <Skeleton className="h-6 w-52 mx-auto" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function RedefinirSenhaPage() {
  return (
    <Suspense fallback={<RedefinirSenhaFallback />}>
      <RedefinirSenhaContent />
    </Suspense>
  );
}
