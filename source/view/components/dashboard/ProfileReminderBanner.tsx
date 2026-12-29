"use client";

import React from "react";
import Link from "next/link";
import { UserCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ProfileReminderBannerProps {
  onDismiss: () => void;
}

export function ProfileReminderBanner({
  onDismiss,
}: ProfileReminderBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-brand-orange/40 bg-brand-ice p-4 shadow-sm overflow-hidden"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange/20 text-brand-navy">
          <UserCheck className="h-5 w-5" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-semibold text-brand-navy">
            Complete seu perfil profissional
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Cadastre seu nome de exibição, registro profissional e logotipo para
            personalizar os cabeçalhos dos seus documentos.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full lg:w-auto lg:shrink-0">
        <Button
          asChild
          size="sm"
          className="w-full sm:w-auto whitespace-normal text-center h-auto min-h-9 py-2 bg-brand-orange hover:bg-brand-orange-dark text-brand-navy font-semibold"
        >
          <Link href="/perfil">Completar perfil profissional</Link>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onDismiss}
          className="w-full sm:w-auto border-brand-navy/20 text-brand-navy hover:bg-brand-navy/5"
        >
          <X className="h-4 w-4 mr-1 shrink-0" />
          Dispensar
        </Button>
      </div>
    </div>
  );
}
