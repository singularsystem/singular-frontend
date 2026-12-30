"use client";

import { useState } from "react";
import { Download, Plus, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import {
  LEGAL_BASIS_LABELS,
  type GuardianLegalBasis,
} from "@/source/model/privacy/PrivacyTypes";
import { useGuardianConsentViewModel } from "@/source/view-model/privacy/useGuardianConsentViewModel";

interface GuardianConsentSectionProps {
  studentId: string;
}

export function GuardianConsentSection({
  studentId,
}: GuardianConsentSectionProps) {
  const { token } = useAuth();
  const { toast } = useToast();
  const {
    consents,
    isLoading,
    isSaving,
    error,
    addConsent,
    revoke,
    exportPackage,
  } = useGuardianConsentViewModel(studentId, token);

  const [showForm, setShowForm] = useState(false);
  const [legalBasis, setLegalBasis] = useState<GuardianLegalBasis>(
    "GuardianConsent_Art14",
  );
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState("Mãe/Pai");
  const [guardianDocument, setGuardianDocument] = useState("");
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await addConsent({
        legalBasis,
        guardianName: guardianName.trim(),
        guardianRelationship: guardianRelationship.trim(),
        guardianDocument: guardianDocument.trim(),
      });
      setGuardianName("");
      setGuardianDocument("");
      setShowForm(false);
      toast({
        title: "Consentimento registrado",
        description:
          "Registro de base legal salvo com hash do documento (sem armazenar CPF em texto claro).",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description:
          err instanceof Error
            ? err.message
            : "Falha ao registrar consentimento.",
      });
    }
  }

  async function handleRevoke(consentId: string) {
    try {
      await revoke(consentId, revokeReason.trim());
      setRevokingId(null);
      setRevokeReason("");
      toast({
        title: "Consentimento revogado",
        description: "A revogação foi registrada na trilha de auditoria.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description:
          err instanceof Error ? err.message : "Falha ao revogar registro.",
      });
    }
  }

  async function handleExport() {
    try {
      await exportPackage("zip");
      toast({
        title: "Pacote LGPD exportado",
        description: "Download do pacote ZIP (Art. 18) iniciado.",
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro na exportação",
        description:
          err instanceof Error ? err.message : "Falha ao exportar pacote LGPD.",
      });
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-brand-navy" />
          <CardTitle className="text-lg text-brand-navy">
            Privacidade e Consentimento (LGPD Art. 14 / 18)
          </CardTitle>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleExport()}
          >
            <Download className="h-4 w-4 mr-1" />
            Exportar ZIP (Art. 18)
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Registrar Base Legal
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-slate-200 bg-brand-ice/40 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="lgpd-basis">Base legal</Label>
                <Select
                  value={legalBasis}
                  onValueChange={(v) => setLegalBasis(v as GuardianLegalBasis)}
                >
                  <SelectTrigger id="lgpd-basis">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(LEGAL_BASIS_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="lgpd-relationship">Vínculo</Label>
                <Input
                  id="lgpd-relationship"
                  value={guardianRelationship}
                  onChange={(e) => setGuardianRelationship(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lgpd-guardian-name">Nome do responsável</Label>
                <Input
                  id="lgpd-guardian-name"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  required
                  minLength={3}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lgpd-guardian-doc">
                  Documento (CPF/RG — salvo apenas como hash)
                </Label>
                <Input
                  id="lgpd-guardian-doc"
                  value={guardianDocument}
                  onChange={(e) => setGuardianDocument(e.target.value)}
                  required
                  minLength={5}
                  placeholder="000.000.000-00"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={isSaving}>
                {isSaving ? "Salvando..." : "Salvar registro"}
              </Button>
            </div>
          </form>
        )}

        {isLoading && (
          <p className="text-sm text-muted-foreground">
            Carregando registros de consentimento...
          </p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}

        {!isLoading && !error && consents.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Nenhum registro de consentimento ou base legal cadastrado para este
            estudante.
          </p>
        )}

        {consents.length > 0 && (
          <div className="space-y-3">
            {consents.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 p-3 text-sm space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-brand-navy">
                      {item.guardianName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({item.guardianRelationship})
                    </span>
                    <Badge variant={item.revokedAtUtc ? "destructive" : "default"}>
                      {item.revokedAtUtc ? "Revogado" : "Ativo"}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Termo v{item.consentTermVersion} ·{" "}
                    {new Date(item.grantedAtUtc).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {LEGAL_BASIS_LABELS[item.legalBasis] ?? item.legalBasis} · Hash
                  doc: <code>{item.guardianDocumentHashPrefix}</code>
                </p>

                {item.revokedAtUtc && item.revocationReason && (
                  <p className="text-xs text-destructive">
                    Motivo da revogação: {item.revocationReason}
                  </p>
                )}

                {!item.revokedAtUtc && (
                  <div>
                    {revokingId === item.id ? (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <Input
                          placeholder="Motivo da revogação (mín. 5 caracteres)"
                          value={revokeReason}
                          onChange={(e) => setRevokeReason(e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={isSaving || revokeReason.trim().length < 5}
                          onClick={() => void handleRevoke(item.id)}
                        >
                          Confirmar revogação
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setRevokingId(null);
                            setRevokeReason("");
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive h-7 px-2"
                        onClick={() => setRevokingId(item.id)}
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        Revogar
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
