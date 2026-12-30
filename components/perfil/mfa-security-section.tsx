"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, ShieldAlert, ShieldCheck, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { buildAuthHeaders, COOKIE_SESSION_TOKEN } from "@/lib/auth-headers";

interface MfaStatus {
  twoFactorEnabled: boolean;
  isMandatoryForUser: boolean;
}

interface MfaSetup {
  sharedKey: string;
  formattedSharedKey: string;
  otpAuthUri: string;
  qrCodeDataUri?: string;
}

export function MfaSecuritySection() {
  const { token, user, fetchUser, login } = useAuth();
  const { toast } = useToast();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [status, setStatus] = useState<MfaStatus | null>(null);
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  async function handleCopyKey(value: string) {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
      setCopiedKey(true);
      toast({ title: "Chave copiada" });
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      toast({
        variant: "destructive",
        title: "Não foi possível copiar",
        description: "Selecione e copie a chave manualmente.",
      });
    }
  }

  const loadStatus = useCallback(async (overrideToken?: string | null) => {
    const activeToken = overrideToken ?? token;
    if (!activeToken) return;
    const res = await fetch(`${apiUrl}/api/v1/users/mfa/status`, {
      credentials: "include",
      headers: buildAuthHeaders(activeToken),
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (res.ok && body?.success && body?.data) {
      setStatus(body.data as MfaStatus);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  async function handleStartSetup() {
    if (!token) return;
    setIsBusy(true);
    try {
      const res = await fetch(`${apiUrl}/api/v1/users/mfa/setup`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(token),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success || !body?.data) {
        throw new Error(body?.message || "Falha ao iniciar configuração 2FA.");
      }
      setSetup(body.data as MfaSetup);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: err instanceof Error ? err.message : "Erro ao configurar 2FA.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleEnable(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setIsBusy(true);
    try {
      const res = await fetch(`${apiUrl}/api/v1/users/mfa/enable`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(token, { "Content-Type": "application/json" }),
        body: JSON.stringify({ code: verifyCode.trim() }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) {
        throw new Error(body?.message || "Código TOTP inválido.");
      }
      setSetup(null);
      setVerifyCode("");
      if (user && body?.data?.tokenExpiration) {
        login(COOKIE_SESSION_TOKEN, body.data.tokenExpiration, {
          ...user,
          twoFactorEnabled: true,
          mfaSetupRequired: false,
        });
      } else {
        await fetchUser(COOKIE_SESSION_TOKEN);
      }
      await loadStatus(COOKIE_SESSION_TOKEN);
      toast({
        title: "2FA ativado",
        description:
          "Sua conta agora está protegida com autenticação em dois fatores.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: err instanceof Error ? err.message : "Falha ao ativar 2FA.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDisable(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setIsBusy(true);
    try {
      const res = await fetch(`${apiUrl}/api/v1/users/mfa/disable`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(token, { "Content-Type": "application/json" }),
        body: JSON.stringify({ currentPassword: disablePassword }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) {
        throw new Error(body?.message || "Falha ao desativar 2FA.");
      }
      setDisablePassword("");
      await loadStatus(COOKIE_SESSION_TOKEN);
      await fetchUser(COOKIE_SESSION_TOKEN);
      toast({ title: "2FA desativado" });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: err instanceof Error ? err.message : "Erro ao desativar 2FA.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {status?.twoFactorEnabled ? (
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-brand-orange" />
            )}
            <CardTitle className="text-lg">
              Autenticação em Dois Fatores (2FA / TOTP)
            </CardTitle>
          </div>
          <Badge variant={status?.twoFactorEnabled ? "default" : "secondary"}>
            {status?.twoFactorEnabled ? "Ativo" : "Inativo"}
          </Badge>
        </div>
        <CardDescription>
          Proteja sua conta com um aplicativo autenticador (Google Authenticator,
          Microsoft Authenticator, Authy ou 1Password).
          {status?.isMandatoryForUser && (
            <span className="block mt-1 font-medium text-brand-orange">
              Obrigatório para contas Admin.
            </span>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!status?.twoFactorEnabled && !setup && (
          <Button
            type="button"
            disabled={isBusy}
            onClick={() => void handleStartSetup()}
          >
            <KeyRound className="h-4 w-4 mr-2" />
            Configurar 2FA
          </Button>
        )}

        {setup && (
          <form
            onSubmit={handleEnable}
            className="rounded-lg border border-slate-200 bg-brand-ice/40 p-4 space-y-4"
          >
            <p className="text-sm">
              Escaneie o QR Code abaixo com seu aplicativo autenticador (Google
              Authenticator, Microsoft Authenticator, Authy ou 1Password):
            </p>
            {setup.qrCodeDataUri && (
              <div className="flex justify-center">
                <Image
                  src={setup.qrCodeDataUri}
                  alt="QR Code 2FA"
                  width={200}
                  height={200}
                  unoptimized
                  className="rounded-lg border bg-white p-2 shadow-sm"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">
                Ou digite a chave manualmente:
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 rounded bg-white border p-2.5 font-mono text-sm tracking-wider select-all">
                  {setup.formattedSharedKey}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyKey(setup.formattedSharedKey)}
                  aria-label="Copiar chave"
                >
                  {copiedKey ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="space-y-1 max-w-xs">
              <Label htmlFor="mfa-verify-code">Código de 6 dígitos</Label>
              <Input
                id="mfa-verify-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isBusy}>
                Ativar 2FA
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSetup(null)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {status?.twoFactorEnabled && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Caso perca acesso ao aplicativo autenticador, entre em contato com
              o suporte.
            </p>

            {status.isMandatoryForUser ? (
              <p className="text-xs text-muted-foreground">
                Contas Admin não podem desativar a autenticação em dois fatores.
              </p>
            ) : (
              <form
                onSubmit={handleDisable}
                className="flex flex-col sm:flex-row gap-2 pt-2 border-t"
              >
                <Input
                  type="password"
                  placeholder="Digite sua senha atual para desativar o 2FA"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={isBusy || !disablePassword}
                >
                  Desativar 2FA
                </Button>
              </form>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
