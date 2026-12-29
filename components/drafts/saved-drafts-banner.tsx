"use client";

import { Button } from "@/components/ui/button";
import {
  clearDraft,
  formatDraftTime,
  FormDraftType,
  listUserDrafts,
  StoredFormDraft,
} from "@/lib/form-drafts";
import { FileEdit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface SavedDraftsBannerProps {
  userId?: string;
  types: FormDraftType[];
  getResumeHref: (draft: StoredFormDraft) => string;
}

export function SavedDraftsBanner({
  userId,
  types,
  getResumeHref,
}: SavedDraftsBannerProps) {
  const [drafts, setDrafts] = useState<StoredFormDraft[]>([]);

  const reload = useCallback(() => {
    if (!userId) {
      setDrafts([]);
      return;
    }
    const all = types.flatMap((t) => listUserDrafts(t, userId));
    all.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    setDrafts(all);
  }, [userId, types.join(",")]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!drafts.length) return null;

  const handleDiscard = (draft: StoredFormDraft) => {
    clearDraft(draft.type, draft.userId, draft.targetId);
    reload();
  };

  return (
    <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-3 sm:p-4 space-y-3">
      <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
        <FileEdit className="w-4 h-4 text-amber-700 shrink-0" />
        <span>Rascunhos salvos neste dispositivo ({drafts.length})</span>
      </div>
      <div className="space-y-2">
        {drafts.map((draft) => (
          <div
            key={`${draft.type}-${draft.targetId}`}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg bg-white border border-amber-200 p-3"
          >
            <div className="min-w-0 text-sm">
              <p className="font-medium text-brand-navy truncate">
                {draft.studentName || "Avaliação em andamento"}
              </p>
              <p className="text-xs text-muted-foreground">
                {draft.subtitle || "Rascunho"}
                {typeof draft.answeredCount === "number" &&
                  typeof draft.totalCount === "number" &&
                  ` • ${draft.answeredCount} de ${draft.totalCount} respondidas`}
                {draft.updatedAt && ` • salvo às ${formatDraftTime(draft.updatedAt)}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button asChild size="sm" className="bg-brand-navy hover:bg-blue-800 text-white">
                <Link href={getResumeHref(draft)}>Continuar</Link>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1 border-amber-300 text-amber-900 hover:bg-amber-100"
                onClick={() => handleDiscard(draft)}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Descartar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
