"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import {
  AlunoDocument,
  getDocumentTypeLabel,
} from "@/source/model/entities/alunos/AlunoEntity";
import { AlertTriangle, ExternalLink, PenLine, User } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface StudentPendingSignaturesNoticeProps {
  studentId?: string | null;
  currentDocumentId?: string | null;
}

const routeByDocType: Record<string, (id: string) => string> = {
  RegularTeacherEvaluationDocument: (id) => `/professor-avaliacao/${id}`,
  PEI: (id) => `/pei/${id}`,
  PAEE: (id) => `/paee/plano/${id}`,
  Report: (id) => `/relatorios/${id}`,
};

export function StudentPendingSignaturesNotice({
  studentId,
  currentDocumentId,
}: StudentPendingSignaturesNoticeProps) {
  const { token, isLoading: authLoading } = useAuth();
  const { secureFetch } = useSecureFetch();
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
  const [pendingDocs, setPendingDocs] = useState<AlunoDocument[]>([]);

  const fetchDocs = useCallback(async () => {
    if (!token || authLoading || !apiUrl || !studentId) return;
    try {
      const response = await secureFetch(
        `${apiUrl}/api/v1/students/${studentId}/documents`,
        { method: "GET" },
      );
      if (!response.ok) return;
      const json = await response.json();
      const rawDocs = Array.isArray(json?.data) ? json.data : [];
      const pending = rawDocs
        .map((d: any): AlunoDocument => ({
          id: d.id,
          type: d.documentType || d.type,
          documentType: d.documentType || d.type,
          date: d.localCreatedAt || d.createdAt || "",
          localCreatedAt: d.localCreatedAt || "",
          status: d.documentStatus || d.status || "",
          isSignable: Boolean(d.isSignable),
          documentStatus: d.documentStatus || "",
          isSigned: Boolean(d.isSigned),
          isSignedByCurrentUser: Boolean(d.isSignedByCurrentUser),
          canCurrentUserSign: Boolean(d.canCurrentUserSign),
          signUrl: d.signUrl || "",
        }))
        .filter(
          (doc: AlunoDocument) =>
            doc.isSignable && !doc.isSigned && doc.id !== currentDocumentId,
        );
      setPendingDocs(pending);
    } catch {
      // Non-blocking banner
    }
  }, [apiUrl, authLoading, currentDocumentId, secureFetch, studentId, token]);

  useEffect(() => {
    void fetchDocs();
  }, [fetchDocs]);

  useEffect(() => {
    if (!token || authLoading || !apiUrl || !studentId) return;
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void fetchDocs();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [apiUrl, authLoading, fetchDocs, studentId, token]);

  if (!studentId || pendingDocs.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm space-y-2">
            <p className="font-semibold">
              Este aluno ainda possui {pendingDocs.length}{" "}
              {pendingDocs.length === 1
                ? "outro documento aguardando"
                : "outros documentos aguardando"}{" "}
              assinatura.
            </p>
            <div className="flex flex-wrap gap-2">
              {pendingDocs.map((doc) => {
                const detailBuilder = routeByDocType[doc.documentType];
                const href = detailBuilder ? detailBuilder(doc.id) : `/alunos/${studentId}`;
                return (
                  <div
                    key={doc.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs"
                  >
                    <Link
                      href={href}
                      className="font-medium text-brand-navy hover:underline inline-flex items-center gap-1"
                    >
                      {getDocumentTypeLabel(doc.documentType)}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    {doc.canCurrentUserSign && doc.signUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          window.open(doc.signUrl, "_blank", "noopener,noreferrer")
                        }
                        className="ml-1 inline-flex items-center gap-1 rounded bg-brand-navy px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-blue-800"
                      >
                        <PenLine className="h-3 w-3" />
                        Assinar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="shrink-0 border-amber-400 bg-white text-amber-900 hover:bg-amber-100 gap-1.5"
        >
          <Link href={`/alunos/${studentId}`}>
            <User className="h-4 w-4" />
            Ver checklist do aluno
          </Link>
        </Button>
      </div>
    </div>
  );
}
