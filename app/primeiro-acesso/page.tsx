"use client";
export const dynamic = "force-dynamic";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { IssuerProfileOnboardingStep } from "@/components/primeiro-acesso/issuer-profile-onboarding-step";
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
import { useAuth } from "@/contexts/auth-context";
import { isAdmin, isSecretary } from "@/source/infrastructure/common/config/roles";
import type { PasswordRuleId } from "@/source/model/entities/first-access/FirstAccessTypes";
import { firstAccessRepository } from "@/source/infrastructure/first-access/FirstAccessRepositoryImpl";
import {
  PASSWORD_RULE_LABELS,
  validatePasswordRule,
} from "@/source/view-model/first-access/validatePasswordRule";
import { passwordsMatch } from "@/source/view-model/first-access/passwordsMatch";
import { useFirstAccessViewModel } from "@/source/view-model/first-access/useFirstAccessViewModel";
import { AccountMismatchNotice } from "@/source/view/components/first-access/AccountMismatchNotice";
import { ResendFirstAccessForm } from "@/source/view/components/first-access/ResendFirstAccessForm";

import {
  ALL_RULES,
  PrimeiroAcessoContent,
  PrimeiroAcessoLoadingSkeleton,
  OnboardingProgressIndicator,
  type Step,
} from "@/components/primeiro-acesso/primeiro-acesso-content";

function PrimeiroAcessoPageInner() {
  const {
    mode,
    linkEmail,
    accountMismatch,
    logoutError,
    isLoggingOut,
    handleLogoutAndContinue,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    failedRules,
    showPasswordMismatchError,
    canSubmit,
    submission,
    statusMessage,
    sessionExpiredError,
    onboardingStep,
    onboardingRoles,
    authToken,
    userFullName,
    completeOnboarding,
    handleSubmit,
  } = useFirstAccessViewModel();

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

  if (
    mode === "loading-auth" ||
    (mode === "redirect-dashboard" && onboardingStep !== "issuer-profile")
  ) {
    return <PrimeiroAcessoLoadingSkeleton />;
  }

  const showOnboardingProgress =
    (mode === "forced-change" || onboardingStep === "issuer-profile") &&
    !isAdmin(onboardingRoles) &&
    !isSecretary(onboardingRoles);

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmit();
  };

  const renderHeaderTitle = () => {
    if (onboardingStep === "issuer-profile") {
      return "Dados profissionais";
    }
    if (mode === "forced-change") {
      return "Troca obrigatória de senha";
    }
    if (mode === "incomplete") {
      return "Link de primeiro acesso incompleto";
    }
    if (mode === "invalid") {
      return "Link de primeiro acesso ausente";
    }
    if (submission === "success") {
      return "Senha definida com sucesso";
    }
    return "Bem-vindo(a) à Singular System";
  };

  const renderHeaderDescription = () => {
    if (onboardingStep === "issuer-profile") {
      return "Confirme ou preencha os dados que serão exibidos no cabeçalho dos seus documentos PDF.";
    }
    if (mode === "forced-change") {
      return "Por segurança, é obrigatória a troca da senha temporária antes de acessar a plataforma.";
    }
    if (mode === "incomplete") {
      return "O link aberto está incompleto. Solicite um novo link de primeiro acesso abaixo.";
    }
    if (mode === "invalid") {
      return "Não encontramos um link válido de primeiro acesso. Você pode solicitar um novo link para seu e-mail.";
    }
    if (submission === "success") {
      return "Tudo pronto! Você já pode entrar na Singular System com sua nova senha.";
    }
    return "Defina sua senha de acesso para começar a utilizar a Singular System.";
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ice p-4">
      <Card className="w-full max-w-md border-brand-navy/10 shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-1">
            <BrandLogo bg="light" width={180} priority />
          </div>
          {showOnboardingProgress && (
            <OnboardingProgressIndicator step={onboardingStep} />
          )}
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange/20 text-brand-navy">
            {onboardingStep === "issuer-profile" ? (
              <FileText className="h-5 w-5" />
            ) : (
              <KeyRound className="h-5 w-5" />
            )}
          </div>
          <CardTitle className="text-xl text-brand-navy">
            {renderHeaderTitle()}
          </CardTitle>
          <CardDescription>{renderHeaderDescription()}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {onboardingStep === "issuer-profile" && authToken ? (
            <IssuerProfileOnboardingStep
              token={authToken}
              userFullName={userFullName}
              onComplete={completeOnboarding}
            />
          ) : mode === "incomplete" || mode === "invalid" ? (
            <ResendFirstAccessForm initialEmail={linkEmail ?? ""} />
          ) : accountMismatch ? (
            <AccountMismatchNotice
              sessionEmail={accountMismatch.sessionEmail}
              linkEmail={accountMismatch.linkEmail}
              isLoggingOut={isLoggingOut}
              logoutError={logoutError}
              onLogoutAndContinue={handleLogoutAndContinue}
            />
          ) : submission === "token-invalid" ? (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Link expirado ou inválido</AlertTitle>
                <AlertDescription>
                  {statusMessage ??
                    "Este link de primeiro acesso expirou, já foi utilizado ou é inválido."}
                </AlertDescription>
              </Alert>
              <ResendFirstAccessForm initialEmail={linkEmail ?? ""} />
            </div>
          ) : submission === "success" ? (
            <Alert className="border-emerald-200 bg-emerald-50">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <AlertTitle className="text-emerald-900">
                Senha cadastrada
              </AlertTitle>
              <AlertDescription className="text-emerald-800">
                {statusMessage ??
                  "Sua senha foi definida com sucesso. Redirecionando para o login..."}
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {sessionExpiredError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Sessão expirada</AlertTitle>
                  <AlertDescription>
                    {statusMessage ??
                      "Sua sessão expirou. Clique em Ir para o login para entrar novamente."}
                  </AlertDescription>
                </Alert>
              )}

              {!sessionExpiredError &&
                (submission === "password-error" ||
                  submission === "network-error") &&
                statusMessage && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{statusMessage}</AlertDescription>
                  </Alert>
                )}

              <form onSubmit={onFormSubmit} className="space-y-4">
                {mode === "link" && linkEmail && (
                  <div className="space-y-2">
                    <Label htmlFor="first-access-email" className="text-brand-navy">
                      E-mail da conta
                    </Label>
                    <Input
                      id="first-access-email"
                      type="email"
                      value={linkEmail}
                      readOnly
                      className="bg-slate-50 text-slate-700"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-brand-navy">
                    Nova senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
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
                    ? "Salvando..."
                    : mode === "link"
                      ? "Definir senha e continuar"
                      : "Atualizar senha e continuar"}
                </Button>
              </form>
            </div>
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

export default function PrimeiroAcessoPage() {
  return (
    <Suspense fallback={<PrimeiroAcessoLoadingSkeleton />}>
      <PrimeiroAcessoPageInner />
    </Suspense>
  );
}
