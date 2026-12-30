"use client";

import { useAlunoDetails } from "../../hooks/alunos/useAlunoDetails";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Heart,
  MapPin,
  Paperclip,
  PenLine,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { formatOptionalText, useAlunosWrite } from "@/source/view-model/plan";
import { getDocumentTypeLabel } from "../../../model/entities/alunos/AlunoEntity";
import { DetalhesEstudanteCard } from "../../components/alunos/DetalhesEstudanteCard";
import { GuardianConsentSection } from "../../components/privacy/GuardianConsentSection";
import { useToast } from "@/hooks/use-toast";

interface AlunoDetailsScreenProps {
  id: string;
}

export function AlunoDetailsScreen({ id }: AlunoDetailsScreenProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const { state, uploadFiles, deleteAttachment, refreshDocuments, getDocumentUrl } = useAlunoDetails(id);
  const [mostrarHistorico, setMostrarHistorico] = useState(true);
  const [showSignChecklistModal, setShowSignChecklistModal] = useState(false);
  const [openedSignIds, setOpenedSignIds] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshDocuments();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [refreshDocuments]);

  const { canEditOrRemove } = useAlunosWrite();

  const handleOpenDocument = (docId: string, type: string) => {
    const route = getDocumentUrl(docId, type);
    if (route) {
      router.push(route);
    }
  };

  const handleUpload = async (files: FileList) => {
    try {
      await uploadFiles(files);
      toast({
        title: "Upload concluído",
        description: "Arquivo(s) anexado(s) com sucesso.",
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Erro no upload",
        description: error instanceof Error ? error.message : "Não foi possível enviar o(s) arquivo(s).",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    try {
      await deleteAttachment(attachmentId);
      toast({
        title: "Anexo excluído",
        description: "O arquivo foi removido com sucesso.",
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Erro ao excluir",
        description: error instanceof Error ? error.message : "Não foi possível remover o arquivo.",
        variant: "destructive",
      });
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleUpload(e.target.files);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) handleUpload(e.dataTransfer.files);
  };


  if (state.isLoading && !state.aluno) {
    return (
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Carregando...</h1>
          <Button variant="outline" onClick={() => router.push("/alunos")}>
            Voltar
          </Button>
        </div>
      </main>
    );
  }

  if (!state.aluno) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Aluno não encontrado</h1>
          <Button variant="outline" onClick={() => router.push("/alunos")}>
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  const { aluno } = state;
  const pendingSignableDocs = state.documents.filter(
    (doc) => doc.isSignable && !doc.isSigned,
  );
  const docsUserCanSign = pendingSignableDocs.filter(
    (doc) => doc.canCurrentUserSign && doc.signUrl,
  );
  const nextDocToSign =
    docsUserCanSign.find((d) => !openedSignIds.includes(d.id)) ??
    docsUserCanSign[0];
  const studentDisabilities = aluno.disabilities ?? aluno.typeOfDisability ?? [];
  const studentDisorders = aluno.disorders ?? [];

  return (
    <div className="flex-1 p-4 sm:p-8 pb-24 sm:pb-12 space-y-6 sm:space-y-8 bg-slate-50/50">
      {/* Card de Perfil Desacoplado com botão de voltar integrado */}
      <DetalhesEstudanteCard
        aluno={aluno}
        onBack={() => router.push("/alunos")}
        onEdit={() => router.push(`/alunos/${id}/editar`)}
        canEdit={canEditOrRemove}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mt-6 sm:mt-8">
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          {/* Informações Pessoais */}
          <div className="bg-white rounded-2xl border border-slate-100/80 p-5 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-5 h-5 text-indigo-600 shrink-0" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Informações Pessoais</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Data de Nascimento
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.formattedDateOfBirth || aluno.dataNascimento || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Sexo
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.sex || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Cor da Pele
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.skinColor || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Estado Civil dos Pais
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.maritalStatusParents || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Cidade / Estado
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.city || aluno.state
                    ? `${aluno.city || "—"}${aluno.state ? ` - ${aluno.state}` : ""}`
                    : "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Endereço
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base uppercase leading-relaxed break-words">
                  {aluno.address ? aluno.address : "Não informado"}
                </p>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Perfil Educacional (AEE / Deficiências / Transtornos)
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Badge
                    variant="outline"
                    className={
                      aluno.registrationType === "AEE"
                        ? "bg-amber-50 text-amber-800 border-amber-300"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }
                  >
                    Tipo: {aluno.registrationType || "Geral"}
                  </Badge>
                  {studentDisabilities.map((d) => (
                    <Badge
                      key={`dis-${d}`}
                      variant="outline"
                      className="bg-blue-50 text-blue-800 border-blue-200"
                    >
                      {d}
                    </Badge>
                  ))}
                  {studentDisorders.map((d) => (
                    <Badge
                      key={`tr-${d}`}
                      variant="outline"
                      className="bg-purple-50 text-purple-800 border-purple-200"
                    >
                      {d}
                    </Badge>
                  ))}
                  {studentDisabilities.length === 0 && studentDisorders.length === 0 && (
                    <span className="text-xs text-slate-500">
                      Nenhuma deficiência ou transtorno informado no cadastro.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Dados Escolares */}
          <div className="bg-white rounded-2xl border border-slate-100/80 p-5 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <GraduationCap className="w-5 h-5 text-emerald-600 shrink-0" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Dados Escolares</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Escola
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {formatOptionalText(aluno.schoolName)}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Série
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.serie || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Cidade / Estado da Escola
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.schoolCity || aluno.schoolState
                    ? `${aluno.schoolCity || "—"}${aluno.schoolState ? ` - ${aluno.schoolState}` : ""}`
                    : "Não informado"}
                </p>
              </div>
            </div>
          </div>

          {/* Documentos de Identificação */}
          <div className="bg-white rounded-2xl border border-slate-100/80 p-5 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-5 h-5 text-purple-600 shrink-0" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Documentos de Identificação</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-6 gap-x-8">
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  CPF
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.cpf || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  RG
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed">
                  {aluno.rg || "Não informado"}
                </p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Cartão SUS
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base leading-relaxed break-all">
                  {aluno.susCard || "Não informado"}
                </p>
              </div>
            </div>
          </div>

          {/* Responsável */}
          {aluno.nameOfPersonResponsible && (
            <div className="bg-white rounded-2xl border border-slate-100/80 p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <Heart className="w-5 h-5 text-pink-500 shrink-0" />
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">Responsável</h2>
              </div>
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Nome do Responsável
                </span>
                <p className="text-slate-800 font-semibold text-sm md:text-base uppercase leading-relaxed">
                  {aluno.nameOfPersonResponsible}
                </p>
              </div>
            </div>
          )}

          {/* Checklist de Documentos e Assinaturas */}
          <div className="bg-white rounded-2xl border border-slate-100/80 p-8 shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center gap-3 hover:cursor-pointer"
                onClick={() => setMostrarHistorico(!mostrarHistorico)}
              >
                <FileText className="w-5 h-5 text-amber-500 shrink-0" />
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Checklist de Documentos e Assinaturas
                </h2>
                {pendingSignableDocs.length > 0 && (
                  <Badge className="bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-100">
                    {pendingSignableDocs.length}{" "}
                    {pendingSignableDocs.length === 1 ? "pendente" : "pendentes"}
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs gap-1.5"
                  onClick={() => void refreshDocuments()}
                  disabled={state.isDocumentsLoading}
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${state.isDocumentsLoading ? "animate-spin" : ""}`}
                  />
                  Atualizar status
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-wider h-8 px-3 rounded-lg"
                  onClick={() => setMostrarHistorico(!mostrarHistorico)}
                >
                  {mostrarHistorico ? "Recolher" : "Expandir"}
                </Button>
              </div>
            </div>

            {pendingSignableDocs.length > 0 && (
              <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2.5 text-sm text-amber-950">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      {pendingSignableDocs.length}{" "}
                      {pendingSignableDocs.length === 1
                        ? "documento pendente"
                        : "documentos pendentes"}{" "}
                      de assinatura
                    </p>
                    <p className="text-xs text-amber-900/80 mt-0.5">
                      Use o checklist abaixo para não deixar nenhum documento sem assinatura.
                    </p>
                  </div>
                </div>
                {docsUserCanSign.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    className="shrink-0 bg-brand-navy hover:bg-blue-800 text-white gap-1.5"
                    onClick={() => setShowSignChecklistModal(true)}
                  >
                    <PenLine className="w-4 h-4" />
                    Assinar pendentes em sequência ({docsUserCanSign.length})
                  </Button>
                )}
              </div>
            )}

            {mostrarHistorico && (
              <div className="space-y-6 pt-6 mt-6 border-t border-slate-100/70 animate-in fade-in duration-300">
                <div>
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                    Relatórios Biopsicossociais e Documentos
                  </h3>
                  <div className="space-y-3">
                    {state.documents.length > 0 ? (
                      state.documents.map((doc) => {
                        const isSigned = Boolean(doc.isSigned);
                        const isSignable = Boolean(doc.isSignable);
                        const canSign = Boolean(doc.canCurrentUserSign && doc.signUrl);
                        return (
                          <div
                            key={doc.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-slate-100 rounded-xl hover:bg-slate-50/60 hover:border-slate-200 transition-all duration-200 group/item"
                          >
                            <div className="flex items-start sm:items-center space-x-3 min-w-0">
                              <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100/80 group-hover/item:text-indigo-600 shrink-0">
                                {isSignable && isSigned ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : isSignable ? (
                                  <Clock className="w-4 h-4 text-amber-600" />
                                ) : (
                                  <FileText className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-semibold text-slate-800 group-hover/item:text-indigo-900 transition-colors text-sm break-words">
                                  {getDocumentTypeLabel(doc.documentType || doc.type)}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  <span className="text-xs text-slate-400">
                                    {doc.localCreatedAt || new Date(doc.date).toLocaleDateString()}
                                  </span>
                                  {isSignable ? (
                                    isSigned ? (
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200"
                                      >
                                        Assinado{doc.localSignedAt ? ` em ${doc.localSignedAt}` : ""}
                                      </Badge>
                                    ) : (
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] bg-amber-50 text-amber-800 border-amber-300"
                                      >
                                        Aguardando assinatura
                                      </Badge>
                                    )
                                  ) : (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] bg-slate-50 text-slate-600 border-slate-200"
                                    >
                                      Documento de apoio
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              {canSign && (
                                <Button
                                  type="button"
                                  size="sm"
                                  className="h-8 text-xs gap-1 bg-brand-navy hover:bg-blue-800 text-white"
                                  onClick={() =>
                                    window.open(doc.signUrl, "_blank", "noopener,noreferrer")
                                  }
                                >
                                  <PenLine className="w-3.5 h-3.5" />
                                  Assinar
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Visualizar documento"
                                className="text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg h-9 w-9"
                                onClick={() => handleOpenDocument(doc.id, doc.documentType || doc.type)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200/80">
                        <FileText className="w-9 h-9 text-slate-300 mb-3" />
                        <p className="text-sm text-slate-400 font-semibold">Nenhum documento encontrado.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar de Anexos */}
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-slate-100/80 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <Paperclip className="w-5 h-5 text-purple-600 shrink-0" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Anexos e Documentos</h2>
            </div>

            <div
              className={`border border-dashed rounded-2xl p-8 mb-6 transition-all duration-200 ${dragOver
                  ? "border-indigo-500 bg-indigo-50/50 scale-[1.01]"
                  : "border-slate-200 bg-slate-50/10 hover:border-slate-300"
                }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="text-center flex flex-col items-center">
                <Upload className="w-9 h-9 text-slate-400 mb-3" />
                <p className="text-xs font-bold text-slate-700 leading-normal">
                  Arraste arquivos aqui ou clique para selecionar
                </p>
                <p className="text-[10px] text-slate-400 mt-1 mb-5 leading-normal">
                  Suporta: PDF, DOC, DOCX, JPG, PNG, etc. (máx. 10MB)
                </p>

                <label className="inline-flex items-center px-4 py-2 bg-indigo-600 text-black text-xs font-bold rounded-lg hover:bg-indigo-700 transition-all cursor-pointer shadow-md shadow-indigo-100">
                  <Plus className="w-3.5 h-3.5 mr-2" />
                  SELECIONAR ARQUIVOS
                  <input type="file" multiple className="hidden" onChange={handleFileInput} />
                </label>
              </div>
            </div>

            <div className="space-y-3">
              {state.attachments.length > 0 ? (
                state.attachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50/80 transition-colors group/att">
                    <div className="min-w-0 flex-1 flex items-center space-x-3">
                      <div className="p-2 bg-slate-100 rounded-xl group-hover/att:bg-white transition-colors">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate text-xs">{att.fileName || att.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">{att.localCreatedAt || new Date(att.uploadDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 opacity-40 group-hover/att:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:text-indigo-600 rounded-lg"
                        onClick={() => window.open(att.url, "_blank", "noopener,noreferrer")}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <a href={att.url} download={att.fileName || att.name} className="p-2 text-slate-500 hover:text-green-600 rounded-lg hover:bg-white transition-colors">
                        <Download className="w-4 h-4" />
                      </a>
                      {canEditOrRemove && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-400 hover:text-red-600 rounded-lg"
                          onClick={() => handleDeleteAttachment(att.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nenhum documento anexado ainda</p>
                  <p className="text-[10.5px] text-slate-400/80 mt-1 leading-normal">Faça upload de documentos importantes do aluno</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showSignChecklistModal} onOpenChange={setShowSignChecklistModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-brand-navy">
              <PenLine className="h-5 w-5" />
              Assinatura guiada em sequência
            </DialogTitle>
            <DialogDescription>
              Cada documento possui um link individual de assinatura. Abra cada item abaixo na ordem, conclua a assinatura na nova aba e atualize o status ao finalizar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5 max-h-72 overflow-y-auto py-2">
            {docsUserCanSign.map((doc, idx) => {
              const opened = openedSignIds.includes(doc.id);
              const isCurrent = nextDocToSign?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                    isCurrent ? "border-brand-navy bg-blue-50/40" : "border-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {idx + 1}. {getDocumentTypeLabel(doc.documentType || doc.type)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {opened ? "Aberto para assinatura" : "Aguardando abertura"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={opened ? "outline" : "default"}
                    className={
                      opened
                        ? "shrink-0 text-xs"
                        : "shrink-0 text-xs bg-brand-navy hover:bg-blue-800 text-white"
                    }
                    onClick={() => {
                      window.open(doc.signUrl, "_blank", "noopener,noreferrer");
                      setOpenedSignIds((prev) =>
                        prev.includes(doc.id) ? prev : [...prev, doc.id],
                      );
                    }}
                  >
                    {opened
                      ? "Reabrir link"
                      : `Abrir assinatura (${idx + 1}/${docsUserCanSign.length})`}
                  </Button>
                </div>
              );
            })}
            {docsUserCanSign.length === 0 && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                Todos os documentos disponíveis para você já foram assinados!
              </div>
            )}
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void refreshDocuments();
              }}
              className="gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar status das assinaturas
            </Button>
            <div className="flex gap-2">
              {nextDocToSign && !openedSignIds.includes(nextDocToSign.id) && (
                <Button
                  type="button"
                  className="bg-brand-navy hover:bg-blue-800 text-white"
                  onClick={() => {
                    window.open(nextDocToSign.signUrl, "_blank", "noopener,noreferrer");
                    setOpenedSignIds((prev) =>
                      prev.includes(nextDocToSign.id)
                        ? prev
                        : [...prev, nextDocToSign.id],
                    );
                  }}
                >
                  Abrir próximo
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowSignChecklistModal(false)}
              >
                Fechar
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mt-6">
        <GuardianConsentSection studentId={id} />
      </div>
    </div>
  );
}
