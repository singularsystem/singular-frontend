"use client";

import React from "react";
import { useConfiguracoesEscolaViewModel } from "@/source/view-model/gestao-escola/useConfiguracoesEscolaViewModel";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Settings2, AlertTriangle, HelpCircle, Save, Check } from "lucide-react";

export function ConfiguracoesEscolaScreen() {
  const vm = useConfiguracoesEscolaViewModel();

  if (vm.isLoading) {
    return (
      <div className="flex-1 space-y-6 p-6 max-w-4xl mx-auto w-full">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings2 className="h-6 w-6 text-brand-navy" />
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
              Configurações da Escola
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Configure quais categorias de profissionais estão habilitadas para a sua instituição.
          </p>
        </div>

        <div>
          <Button
            onClick={() => vm.save()}
            disabled={vm.isSaving || vm.isReadOnly || !vm.hasChanges}
            title={
              vm.isReadOnly
                ? "Ação não permitida com assinatura em atraso ou vencida."
                : undefined
            }
            className="bg-brand-navy hover:bg-brand-navy/90 text-white font-medium shadow-sm transition-all"
          >
            <Save className="w-4 h-4 mr-2" />
            {vm.isSaving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      </div>

      {/* Deactivation warning alert */}
      {vm.showDeactivationWarning && (
        <Alert
          role="status"
          className="bg-amber-50 border-amber-200 text-amber-900 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <AlertDescription className="text-sm leading-relaxed">
            {vm.deactivationWarningMessage}
          </AlertDescription>
        </Alert>
      )}

      {/* Configuration Card */}
      <Card className="border border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-brand-navy">
            Profissionais Habilitados
          </CardTitle>
          <CardDescription>
            Defina quais tipos de especialistas podem ser registrados e ter acesso às funcionalidades escolares.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 divide-y divide-border">
          {/* Psicólogo */}
          <div className="flex items-center justify-between pt-4 first:pt-0">
            <div className="space-y-0.5 pr-4">
              <Label
                htmlFor="switch-psychologist"
                className="text-base font-medium text-slate-800 cursor-pointer"
              >
                Psicólogo
              </Label>
              <p className="text-sm text-muted-foreground">
                Permite o cadastro e atuação de profissionais da psicologia na escola.
              </p>
            </div>
            <Switch
              id="switch-psychologist"
              checked={vm.psychologistEnabled}
              onCheckedChange={vm.setPsychologistEnabled}
              disabled={vm.isReadOnly || vm.isSaving}
              aria-label="Habilitar Psicólogo"
            />
          </div>

          {/* Psicopedagogo */}
          <div className="flex items-center justify-between pt-4">
            <div className="space-y-0.5 pr-4">
              <Label
                htmlFor="switch-psychopedagogue"
                className="text-base font-medium text-slate-800 cursor-pointer"
              >
                Psicopedagogo
              </Label>
              <p className="text-sm text-muted-foreground">
                Permite o cadastro e atuação de especialistas em psicopedagogia.
              </p>
            </div>
            <Switch
              id="switch-psychopedagogue"
              checked={vm.psychopedagogueEnabled}
              onCheckedChange={vm.setPsychopedagogueEnabled}
              disabled={vm.isReadOnly || vm.isSaving}
              aria-label="Habilitar Psicopedagogo"
            />
          </div>

          {/* Assistente Social (Locked with Tooltip) */}
          <div className="flex items-center justify-between pt-4">
            <div className="space-y-0.5 pr-4">
              <div className="flex items-center gap-1.5">
                <Label
                  htmlFor="switch-social-work"
                  className="text-base font-medium text-slate-400 cursor-not-allowed"
                >
                  Assistente Social
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                        aria-label="Informações sobre Assistente Social"
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">
                      {vm.socialWorkTooltipMessage}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-sm text-muted-foreground/60">
                Módulo especial de assistência social institucional.
              </p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} className="inline-block cursor-not-allowed">
                    <Switch
                      id="switch-social-work"
                      checked={vm.socialWorkEnabled}
                      disabled={true}
                      aria-disabled="true"
                      aria-label="Assistente Social (Desabilitado)"
                      className="cursor-not-allowed opacity-50"
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs">
                  {vm.socialWorkTooltipMessage}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
