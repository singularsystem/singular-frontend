"use client";
export const dynamic = "force-dynamic";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { env } from "@/source/infrastructure/common/config/env";
import { validateNextSafe } from "@/source/view-model/login/validateNextSafe";
import { readAndClearInitialLoginEmail } from "@/source/view-model/login/initialLoginEmail";
import { ResendFirstAccessForm } from "@/source/view/components/first-access/ResendFirstAccessForm";

function LoginSkeleton() {
  return (
    <div className="flex h-screen items-center justify-center bg-brand-navy p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3">
          <Skeleton className="h-7 w-48 mx-auto" />
          <Skeleton className="h-4 w-56 mx-auto" />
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

function LoginContent() {
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resendDialogOpen, setResendDialogOpen] = useState(false);
  const [mfaChallengeToken, setMfaChallengeToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaRecoveryCode, setMfaRecoveryCode] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, user, login, isLoading: authLoading } = useAuth();
  const apiUrl = env.apiUrl;

  const safeNext = validateNextSafe(searchParams?.get("next"));

  // Lê e consome Email_Inicial_Login do sessionStorage ao montar (Req 14.6, 14.7)
  useEffect(() => {
    const initialEmail = readAndClearInitialLoginEmail();
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, []);

  // Redirecionar se já estiver autenticado (Req 14.1, 14.3, 14.4)
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      if (user.mustChangePassword) {
        router.push("/primeiro-acesso");
      } else if (user.mfaSetupRequired) {
        router.push("/perfil?mfaSetup=1");
      } else {
        router.push(safeNext ?? "/dashboard");
      }
    }
  }, [isAuthenticated, user, router, authLoading, safeNext]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes("@")) {
      toast({
        variant: "destructive",
        title: "E-mail inválido",
        description: "Por favor, insira um e-mail válido.",
      });
      return;
    }

    if (!password || password.length < 6) {
      toast({
        variant: "destructive",
        title: "Senha inválida",
        description: "A senha deve ter pelo menos 6 caracteres.",
      });
      return;
    }

    setIsLoading(true);

    const data = {
      email: email.trim(),
      password: password,
      rememberMe: rememberMe,
    };

    try {
      const response = await fetch(`${apiUrl}/api/v1/users/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Resposta do servidor não é JSON válido");
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Erro ao fazer login");
      }

      if (result.success) {
        if (result?.data?.mfaRequired && result?.data?.mfaChallengeToken) {
          setMfaChallengeToken(result.data.mfaChallengeToken);
          toast({
            title: "Verificação em dois fatores",
            description:
              "Informe o código de 6 dígitos do seu aplicativo autenticador ou um código de recuperação.",
          });
          return;
        }

        const authToken: string | undefined = result?.data?.token;
        const tokenExpiration: string | undefined =
          result?.data?.tokenExpiration;

        if (!authToken || !tokenExpiration) {
          throw new Error("Resposta de login inválida: token ausente.");
        }

        await completeSessionLogin(
          authToken,
          tokenExpiration,
          Boolean(result.data.mustChangePassword),
          Boolean(result.data.mfaSetupRequired),
        );
      } else {
        toast({
          variant: "destructive",
          title: "Erro ao fazer login",
          description: result.message || "Credenciais inválidas",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao fazer login",
        description:
          error instanceof Error
            ? error.message
            : "Ocorreu um erro ao tentar fazer login. Verifique suas credenciais e tente novamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const completeSessionLogin = async (
    authToken: string,
    tokenExpiration: string,
    mustChangeFromLogin: boolean,
    mfaSetupRequiredFromLogin: boolean,
  ) => {
    const meResponse = await fetch(`${apiUrl}/api/v1/users/me`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (!meResponse.ok) {
      const errorData = await meResponse.json().catch(() => ({}));
      throw new Error(
        errorData.message || "Falha ao carregar dados do usuário."
      );
    }

    const meResult = await meResponse.json();
    if (!meResult?.success || !meResult?.data?.id) {
      throw new Error(
        meResult?.message || "Falha ao carregar dados do usuário."
      );
    }

    const userData = {
      id: meResult.data.id,
      userName: meResult.data.userName,
      fullName: meResult.data.fullName,
      email: meResult.data.email,
      roles: meResult.data.roles ?? [],
      state: meResult.data.state,
      city: meResult.data.city,
      schoolID: meResult.data.schoolID,
      schoolName: meResult.data.schoolName,
      dateOfBirth: meResult.data.formattedDateOfBirth,
      sex: meResult.data.sex,
      age: meResult.data.age,
      address: meResult.data.address,
      lastLogin: meResult.data.lastLogin,
      localLastLogin: meResult.data.localLastLogin,
      status: meResult.data.status,
      mustChangePassword: Boolean(meResult.data.mustChangePassword),
      twoFactorEnabled: Boolean(meResult.data.twoFactorEnabled),
      mfaSetupRequired: Boolean(meResult.data.mfaSetupRequired),
      formattedDateOfBirth: meResult.data.formattedDateOfBirth,
      planType: meResult.data.planType,
      planStatus: meResult.data.planStatus,
      quotaDocuments: meResult.data.quotaDocuments,
      quotaUsed: meResult.data.quotaUsed,
    };

    login(authToken, tokenExpiration, userData);

    if (mustChangeFromLogin || userData.mustChangePassword) {
      toast({
        title: "Troca de senha obrigatória",
        description:
          "Antes de acessar o sistema, você precisa definir uma nova senha.",
        variant: "warning",
      });
      router.push("/primeiro-acesso");
    } else if (mfaSetupRequiredFromLogin || meResult.data.mfaSetupRequired) {
      toast({
        title: "Configuração de 2FA obrigatória",
        description:
          "Contas Admin devem ativar a autenticação em dois fatores antes de continuar.",
        variant: "warning",
      });
      router.push("/perfil?mfaSetup=1");
    } else {
      toast({
        title: "Login realizado com sucesso",
        description: "Bem-vindo(a) ao Singular System",
        variant: "success",
      });
      router.push(safeNext ?? "/dashboard");
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallengeToken) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}/api/v1/users/mfa/verify-login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeToken: mfaChallengeToken,
          code: mfaCode.trim() || undefined,
          recoveryCode: mfaRecoveryCode.trim() || undefined,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success || !result?.data?.token) {
        throw new Error(result?.message || "Código 2FA inválido ou expirado.");
      }

      await completeSessionLogin(
        result.data.token,
        result.data.tokenExpiration,
        Boolean(result.data.mustChangePassword),
        Boolean(result.data.mfaSetupRequired),
      );
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Falha na verificação 2FA",
        description:
          error instanceof Error ? error.message : "Código 2FA inválido.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return <LoginSkeleton />;
  }

  return (
    <main className="min-h-screen p-4 bg-brand-navy">
      <div className="w-full flex items-center justify-between pr-2 pl-2">
        <BrandLogo bg="dark" width={180} priority />

        <nav className="flex space-x-4">
          <Link
            href="/#planos"
            className="text-sm text-white/90 hover:text-brand-orange transition-colors font-medium"
          >
            Ver Planos e Preços
          </Link>
        </nav>
      </div>

      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Card className="w-full max-w-md shadow-[0_25px_50px_-12px_rgba(0,0,0,1.25)]">
          <CardHeader className="space-y-1 mb-5">
            <CardTitle className="text-2xl mt-4 text-brand-navy text-center">
              Entrar no Singular System
            </CardTitle>
            <CardDescription className="text-center text-gray-600">
              Entre na sua conta para continuar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mfaChallengeToken ? (
              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mfaCode">Código do aplicativo autenticador (6 dígitos)</Label>
                  <Input
                    id="mfaCode"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mfaRecoveryCode">Ou código de recuperação</Label>
                  <Input
                    id="mfaRecoveryCode"
                    placeholder="XXXX-XXXX"
                    value={mfaRecoveryCode}
                    onChange={(e) => setMfaRecoveryCode(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold shadow-md"
                  disabled={isLoading || (!mfaCode.trim() && !mfaRecoveryCode.trim())}
                >
                  {isLoading ? "Verificando..." : "Confirmar 2FA"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setMfaChallengeToken(null);
                    setMfaCode("");
                    setMfaRecoveryCode("");
                  }}
                >
                  Voltar para o login
                </Button>
              </form>
            ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu.email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  <button
                    type="button"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm absolute right-3 bottom-3"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    className="w-4 h-4"
                    id="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={isLoading}
                  />
                  <Label
                    htmlFor="rememberMe"
                    className="select-none text-gray-500 font-normal"
                  >
                    Lembrar de mim?
                  </Label>
                </div>
                <Link
                  href="/recuperar-senha"
                  className="text-xs font-medium text-brand-link hover:underline"
                >
                  Esqueci minha senha
                </Link>
              </div>
              <Button
                type="submit"
                className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold shadow-md"
                disabled={isLoading || authLoading}
              >
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>
            </form>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-2 text-center">
            <button
              type="button"
              onClick={() => setResendDialogOpen(true)}
              className="text-xs font-medium text-brand-link hover:underline"
            >
              Não recebi / meu link venceu
            </button>
          </CardFooter>
        </Card>
      </div>

      <Dialog open={resendDialogOpen} onOpenChange={setResendDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-navy">
              Reenviar link de primeiro acesso
            </DialogTitle>
            <DialogDescription>
              Informe o e-mail utilizado na sua compra para solicitar um novo
              link de definição de senha.
            </DialogDescription>
          </DialogHeader>
          <ResendFirstAccessForm initialEmail={email} />
        </DialogContent>
      </Dialog>

      <div className="text-center text-xs text-white">
        © {new Date().getFullYear()} Singular System
      </div>
    </main>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginContent />
    </Suspense>
  );
}
