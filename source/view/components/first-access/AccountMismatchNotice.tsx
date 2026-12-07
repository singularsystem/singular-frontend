"use client";

import React from "react";
import { AlertTriangle, LogOut } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export interface AccountMismatchNoticeProps {
  sessionEmail: string;
  linkEmail: string;
  isLoggingOut: boolean;
  logoutError: string | null;
  onLogoutAndContinue: () => void;
}

export function AccountMismatchNotice({
  sessionEmail,
  linkEmail,
  isLoggingOut,
  logoutError,
  onLogoutAndContinue,
}: AccountMismatchNoticeProps) {
  return (
    <div className="space-y-4">
      <Alert className="border-brand-orange/40 bg-brand-ice">
        <AlertTriangle className="h-4 w-4 text-brand-navy" />
        <AlertTitle className="text-brand-navy font-semibold">
          Sessão aberta em outra conta
        </AlertTitle>
        <AlertDescription className="text-slate-700 space-y-2 mt-1">
          <p>
            Você está autenticado(a) atualmente como{" "}
            <strong className="text-brand-navy break-all">{sessionEmail}</strong>
            , mas este link de primeiro acesso pertence à conta{" "}
            <strong className="text-brand-navy break-all">{linkEmail}</strong>.
          </p>
          <p>
            Para definir a senha da nova conta sem misturar sessões, saia da
            conta atual para continuar nesta mesma tela.
          </p>
        </AlertDescription>
      </Alert>

      {logoutError && (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível encerrar a sessão</AlertTitle>
          <AlertDescription>{logoutError}</AlertDescription>
        </Alert>
      )}

      <Button
        type="button"
        onClick={onLogoutAndContinue}
        disabled={isLoggingOut}
        className="w-full bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
      >
        <LogOut className="mr-2 h-4 w-4" />
        {isLoggingOut ? "Saindo da sessão..." : "Sair e continuar"}
      </Button>
    </div>
  );
}
