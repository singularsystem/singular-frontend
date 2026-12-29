"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useSecureFetch } from "@/hooks/useSecureFetch";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  PenLine,
  User,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface PendingSignatureItem {
  documentId: string;
  documentType: string;
  documentLabel: string;
  studentId: string;
  studentName: string;
  localCreatedAt: string;
  signUrl: string;
  canSignNow: boolean;
  detailPath: string;
}

interface PendingSignaturesSummary {
  totalPending: number;
  studentsCount: number;
  items: PendingSignatureItem[];
}

export function PendingSignaturesBanner() {
  const { token, isLoading: authLoading } = useAuth();
  const { secureFetch } = useSecureFetch();
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

  const [summary, setSummary] = useState<PendingSignaturesSummary | null>(null);
  const [expanded, setExpanded] = useState(false);

  const fetchPending = useCallback(async () => {
    if (!token || authLoading || !apiUrl) return;
    try {
      const response = await secureFetch(
        `${apiUrl}/api/v1/documents/pending-signatures`,
        { method: "GET" },
      );
      if (!response.ok) return;
      const json = await response.json();
      const data = json?.data ?? json?.Data;
      if (json?.success !== false && data && Number(data.totalPending ?? 0) > 0) {
        setSummary({
          totalPending: Number(data.totalPending ?? 0),
          studentsCount: Number(data.studentsCount ?? 0),
          items: Array.isArray(data.items) ? data.items : [],
        });
      } else {
        setSummary(null);
      }
    } catch {
      // Silently ignore so dashboard never breaks on signature endpoint errors
    }
  }, [apiUrl, authLoading, secureFetch, token]);

  useEffect(() => {
    void fetchPending();
  }, [fetchPending]);

  useEffect(() => {
    if (!token || authLoading || !apiUrl) return;
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void fetchPending();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [apiUrl, authLoading, fetchPending, token]);

  if (!summary || summary.totalPending <= 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">
              Você possui {summary.totalPending}{" "}
              {summary.totalPending === 1
                ? "documento pendente"
                : "documentos pendentes"}{" "}
              de assinatura em {summary.studentsCount}{" "}
              {summary.studentsCount === 1 ? "aluno" : "alunos"}.
            </p>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Revise e assine os documentos pendentes para concluir o acompanhamento.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-amber-400 bg-white text-amber-900 hover:bg-amber-100 gap-1.5"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? (
              <>
                Ocultar lista <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Ver pendências <ChevronDown className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-3 border-t border-amber-200 space-y-2 max-h-72 overflow-y-auto">
          {summary.items.map((item) => (
            <div
              key={`${item.documentType}-${item.documentId}`}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg bg-white border border-amber-200/80 p-3"
            >
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-slate-900 truncate">
                  {item.documentLabel} • {item.studentName}
                </p>
                <p className="text-xs text-slate-500">
                  Criado em {item.localCreatedAt}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button asChild variant="outline" size="sm" className="h-8 text-xs gap-1">
                  <Link href={`/alunos/${item.studentId}`}>
                    <User className="h-3.5 w-3.5" />
                    Ver aluno
                  </Link>
                </Button>
                {item.canSignNow && item.signUrl ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 text-xs gap-1 bg-brand-navy hover:bg-blue-800 text-white"
                    onClick={() =>
                      window.open(item.signUrl, "_blank", "noopener,noreferrer")
                    }
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    Assinar
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm" className="h-8 text-xs gap-1">
                    <Link href={item.detailPath}>
                      <ExternalLink className="h-3.5 w-3.5" />
                      Abrir
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
