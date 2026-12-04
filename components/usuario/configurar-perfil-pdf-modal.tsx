"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  useAdminIssuerProfileViewModel,
  validateLogoFile,
} from "@/source/view-model/perfil/useAdminIssuerProfileViewModel";
import { AlertCircle, Loader2, Save } from "lucide-react";

export interface ConfigurarPerfilPdfModalProps {
  userId: string | null;
  userName: string;
  open: boolean;
  onClose: () => void;
  token: string | null;
}

export function ConfigurarPerfilPdfModal({
  userId,
  userName,
  open,
  onClose,
  token,
}: ConfigurarPerfilPdfModalProps) {
  const { toast } = useToast();
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    displayName,
    setDisplayName,
    professionalRegistration,
    setProfessionalRegistration,
    phone,
    setPhone,
    email,
    setEmail,
    logoPreviewUrl,
    handleFileChange,
    saveProfile,
    isLoading,
    isSaving,
    errorMessage,
  } = useAdminIssuerProfileViewModel(open ? userId : null, token);

  useEffect(() => {
    if (open) {
      setDisplayNameError(null);
      setFileError(null);
    }
  }, [open, userId]);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      onClose();
    }
  };

  const handleLogoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setFileError(null);
      handleFileChange(null);
      return;
    }

    const validationError = validateLogoFile(file);
    if (validationError) {
      setFileError(validationError);
      handleFileChange(null);
      return;
    }

    setFileError(null);
    handleFileChange(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      setDisplayNameError("O nome profissional é obrigatório.");
      return;
    }

    setDisplayNameError(null);
    const saved = await saveProfile();
    if (saved) {
      toast({
        variant: "success",
        title: "Perfil PDF configurado",
        description: `Os dados de emissor de ${userName} foram salvos com sucesso.`,
      });
      onClose();
    } else {
      toast({
        variant: "destructive",
        title: "Erro ao salvar perfil PDF",
        description: errorMessage || "Não foi possível salvar os dados do emissor.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-brand-navy">
            Configurar Perfil PDF — {userName}
          </DialogTitle>
          <DialogDescription>
            Defina os dados profissionais e logotipo que aparecerão no cabeçalho dos documentos PDF emitidos por este usuário.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4 py-4" data-testid="perfil-pdf-skeleton">
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-gray-200 animate-pulse" />
              <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-gray-200 animate-pulse" />
              <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-4 w-28 rounded bg-gray-200 animate-pulse" />
                <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-28 rounded bg-gray-200 animate-pulse" />
                <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-56 rounded bg-gray-200 animate-pulse" />
              <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="admin-issuer-displayName">
                Nome Profissional ou da Instituição *
              </Label>
              <Input
                id="admin-issuer-displayName"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (displayNameError && e.target.value.trim()) {
                    setDisplayNameError(null);
                  }
                }}
                maxLength={200}
                placeholder="Ex.: Dra. Maria Silva / Clínica Especializada"
                aria-invalid={Boolean(displayNameError)}
              />
              {displayNameError && (
                <p role="alert" className="text-xs text-red-600">
                  {displayNameError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-issuer-registration">
                Registro Profissional (opcional)
              </Label>
              <Input
                id="admin-issuer-registration"
                value={professionalRegistration}
                onChange={(e) => setProfessionalRegistration(e.target.value)}
                placeholder="Ex.: CRP 06/12345, CRM 98765"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="admin-issuer-phone">Telefone (opcional)</Label>
                <Input
                  id="admin-issuer-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-issuer-email">E-mail (opcional)</Label>
                <Input
                  id="admin-issuer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contato@profissional.com.br"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t">
              <Label htmlFor="admin-issuer-logo">
                Logotipo (PNG ou JPG, máx. 2 MB)
              </Label>
              <Input
                id="admin-issuer-logo"
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleLogoInputChange}
              />
              {fileError && (
                <p role="alert" className="text-xs text-red-600">
                  {fileError}
                </p>
              )}
              {logoPreviewUrl && (
                <div className="flex items-center gap-2 border p-2 rounded-md bg-white">
                  <span className="text-xs text-muted-foreground">
                    Pré-visualização:
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoPreviewUrl}
                    alt="Pré-visualização do logotipo"
                    className="max-h-12 max-w-[140px] object-contain"
                  />
                </div>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-brand-navy text-white hover:bg-brand-navy/90"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
