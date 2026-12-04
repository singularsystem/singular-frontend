"use client";

import React, { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIssuerProfileViewModel } from "@/source/view-model/perfil/useIssuerProfileViewModel";
import { validateLogoFile } from "@/source/view-model/perfil/useAdminIssuerProfileViewModel";
import { AlertCircle, CheckCircle2, Loader2, Pencil, Save } from "lucide-react";

export interface IssuerProfileOnboardingStepProps {
  token: string;
  userFullName: string;
  onComplete: () => void;
}

export function isIssuerProfilePreConfigured(
  displayName: string,
  userFullName: string
): boolean {
  const normalizedDisplay = displayName.trim().toLowerCase();
  const normalizedFull = userFullName.trim().toLowerCase();
  return normalizedDisplay.length > 0 && normalizedDisplay !== normalizedFull;
}

export function IssuerProfileOnboardingStep({
  token,
  userFullName,
  onComplete,
}: IssuerProfileOnboardingStepProps) {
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
  } = useIssuerProfileViewModel(token);

  const isPreConfigured = isIssuerProfilePreConfigured(displayName, userFullName);

  const [initialized, setInitialized] = useState(!isLoading);
  const [isEditing, setIsEditing] = useState<boolean>(() =>
    !isLoading ? !isPreConfigured || Boolean(errorMessage) : false
  );
  const [isDirty, setIsDirty] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !initialized) {
      setIsEditing(!isPreConfigured || Boolean(errorMessage));
      setInitialized(true);
    }
  }, [isLoading, initialized, isPreConfigured, errorMessage]);

  const handleConfirm = async () => {
    if (!isDirty) {
      onComplete();
      return;
    }

    if (!displayName.trim()) {
      setValidationError("O nome profissional é obrigatório.");
      return;
    }

    setValidationError(null);
    const saved = await saveProfile();
    if (saved) {
      onComplete();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      setValidationError("O nome profissional é obrigatório.");
      return;
    }

    setValidationError(null);
    const saved = await saveProfile();
    if (saved) {
      onComplete();
    }
  };

  const handleLogoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setFileError(null);
      handleFileChange(null);
      return;
    }

    const err = validateLogoFile(file);
    if (err) {
      setFileError(err);
      handleFileChange(null);
      return;
    }

    setFileError(null);
    setIsDirty(true);
    handleFileChange(file);
  };

  if (isLoading) {
    return (
      <div className="space-y-4 py-4" data-testid="onboarding-profile-skeleton">
        <div className="h-4 w-3/4 rounded bg-gray-200 animate-pulse" />
        <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
        <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
        <div className="h-10 w-full rounded bg-gray-200 animate-pulse" />
      </div>
    );
  }

  if (!isEditing && isPreConfigured) {
    return (
      <div className="space-y-4" data-testid="onboarding-view-mode">
        <p className="text-sm text-muted-foreground">
          Confira seus dados profissionais que aparecerão nos documentos PDF.
        </p>

        {errorMessage && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <div className="rounded-md border bg-gray-50 p-4 space-y-2 text-sm">
          <div>
            <span className="font-medium text-brand-navy">Nome Profissional: </span>
            <span>{displayName}</span>
          </div>
          {professionalRegistration && (
            <div>
              <span className="font-medium text-brand-navy">Registro Profissional: </span>
              <span>{professionalRegistration}</span>
            </div>
          )}
          {phone && (
            <div>
              <span className="font-medium text-brand-navy">Telefone: </span>
              <span>{phone}</span>
            </div>
          )}
          {email && (
            <div>
              <span className="font-medium text-brand-navy">E-mail: </span>
              <span>{email}</span>
            </div>
          )}
          {logoPreviewUrl && (
            <div className="pt-2">
              <span className="block font-medium text-brand-navy mb-1">Logotipo:</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoPreviewUrl}
                alt="Logotipo do emissor"
                className="max-h-14 max-w-[160px] object-contain border rounded bg-white p-1"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSaving}
            className="w-full bg-brand-navy text-white hover:bg-brand-navy/90"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Confirmar e entrar
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsEditing(true)}
            disabled={isSaving}
            className="w-full"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onComplete}
            disabled={isSaving}
            className="w-full text-muted-foreground"
          >
            Pular por agora
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
      data-testid="onboarding-edit-mode"
    >
      <p className="text-sm text-muted-foreground">
        Preencha seus dados profissionais antes de continuar. Eles aparecerão no cabeçalho de todos os documentos PDF gerados.
      </p>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="onboarding-displayName">
          Nome Profissional ou da Instituição *
        </Label>
        <Input
          id="onboarding-displayName"
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value);
            setIsDirty(true);
            if (validationError && e.target.value.trim()) {
              setValidationError(null);
            }
          }}
          maxLength={200}
          placeholder="Ex.: Dra. Maria Silva / Clínica Especializada"
          aria-invalid={Boolean(validationError)}
        />
        {validationError && (
          <p role="alert" className="text-xs text-red-600">
            {validationError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="onboarding-registration">
          Registro Profissional (opcional)
        </Label>
        <Input
          id="onboarding-registration"
          value={professionalRegistration}
          onChange={(e) => {
            setProfessionalRegistration(e.target.value);
            setIsDirty(true);
          }}
          placeholder="Ex.: CRP 06/12345, CRM 98765"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="onboarding-phone">Telefone (opcional)</Label>
          <Input
            id="onboarding-phone"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setIsDirty(true);
            }}
            placeholder="(00) 00000-0000"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="onboarding-email">E-mail (opcional)</Label>
          <Input
            id="onboarding-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setIsDirty(true);
            }}
            placeholder="contato@profissional.com.br"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="onboarding-logo">
          Logotipo (PNG ou JPG, máx. 2 MB)
        </Label>
        <Input
          id="onboarding-logo"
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
            <span className="text-xs text-muted-foreground">Pré-visualização:</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoPreviewUrl}
              alt="Pré-visualização do logotipo"
              className="max-h-12 max-w-[140px] object-contain"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <Button
          type="submit"
          disabled={isSaving}
          className="w-full bg-brand-navy text-white hover:bg-brand-navy/90"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Salvar e entrar
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onComplete}
          disabled={isSaving}
          className="w-full text-muted-foreground"
        >
          Pular por agora
        </Button>
      </div>
    </form>
  );
}
