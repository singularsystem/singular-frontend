"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type {
  AdminProfessionalConfig,
  UpdateAdminProfessionalConfigInput,
} from "@/source/model/entities/admin/AdminTenantDetailEntity";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

export interface ProfessionalConfigFormProps {
  tenantLabel: string;
  config: AdminProfessionalConfig;
  isSubmitting: boolean;
  serverError: string | null;
  onSave: (input: UpdateAdminProfessionalConfigInput) => Promise<boolean>;
}

export function ProfessionalConfigForm({
  tenantLabel,
  config,
  isSubmitting,
  serverError,
  onSave,
}: ProfessionalConfigFormProps) {
  const [psychologistEnabled, setPsychologistEnabled] = useState(config.psychologistEnabled);
  const [psychopedagogueEnabled, setPsychopedagogueEnabled] = useState(
    config.psychopedagogueEnabled,
  );
  const [socialWorkEnabled, setSocialWorkEnabled] = useState(config.socialWorkEnabled);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setPsychologistEnabled(config.psychologistEnabled);
    setPsychopedagogueEnabled(config.psychopedagogueEnabled);
    setSocialWorkEnabled(config.socialWorkEnabled);
  }, [config]);

  const handleConfirm = async (reason: string) => {
    const ok = await onSave({
      psychologistEnabled,
      psychopedagogueEnabled,
      socialWorkEnabled,
      reason,
    });
    if (ok) {
      setConfirmOpen(false);
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="font-heading text-lg text-brand-navy">
          {ADMIN_TEXTS.tenantDetail.professionalConfigSection}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-md border border-border p-3">
            <Label htmlFor="prof-psychologist">Psicólogo</Label>
            <Switch
              id="prof-psychologist"
              data-testid="switch-psychologist"
              checked={psychologistEnabled}
              onCheckedChange={setPsychologistEnabled}
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-border p-3">
            <Label htmlFor="prof-psychopedagogue">Psicopedagogo</Label>
            <Switch
              id="prof-psychopedagogue"
              data-testid="switch-psychopedagogue"
              checked={psychopedagogueEnabled}
              onCheckedChange={setPsychopedagogueEnabled}
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-border p-3">
            <Label htmlFor="prof-social-work">Assistente Social</Label>
            <Switch
              id="prof-social-work"
              data-testid="switch-social-work"
              checked={socialWorkEnabled}
              onCheckedChange={setSocialWorkEnabled}
            />
          </div>
        </div>

        <Button
          type="button"
          data-testid="save-professional-config-button"
          onClick={() => setConfirmOpen(true)}
          className="bg-brand-navy hover:bg-brand-navy-light text-white"
        >
          {ADMIN_TEXTS.tenantDetail.actions.saveProfessionalConfig}
        </Button>

        <ConfirmActionDialog
          open={confirmOpen}
          title={ADMIN_TEXTS.tenantDetail.professionalConfigSection}
          targetTenant={tenantLabel}
          effectDescription={`Psicólogo: ${psychologistEnabled ? "Habilitado" : "Desabilitado"}, Psicopedagogo: ${psychopedagogueEnabled ? "Habilitado" : "Desabilitado"}, Assistente Social: ${socialWorkEnabled ? "Habilitado" : "Desabilitado"}.`}
          isSubmitting={isSubmitting}
          serverError={serverError}
          onConfirm={handleConfirm}
          onClose={() => setConfirmOpen(false)}
        />
      </CardContent>
    </Card>
  );
}
