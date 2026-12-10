export type TrialQuotaOperationType = "IA" | "PDF";

export interface TrialQuotaExceededPayload {
  code: "TRIAL_QUOTA_EXCEEDED";
  message: string;
  operationType: TrialQuotaOperationType;
  limit: number;
  usedCount: number;
  trialEndsAtUtc?: string | null;
}

export interface FormattedTrialReleaseDate {
  hasValidDate: boolean;
  formatted: string | null;
}

const SAO_PAULO_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/**
 * Converte uma data/hora UTC ISO 8601 para America/Sao_Paulo no formato dd/MM/yyyy HH:mm (Req 2.3, 2.5).
 * Nunca lança exceção; devolve { hasValidDate: false, formatted: null } para valor ausente ou inválido.
 */
export function formatTrialReleaseDate(
  isoUtc?: string | null
): FormattedTrialReleaseDate {
  if (typeof isoUtc !== "string") {
    return { hasValidDate: false, formatted: null };
  }

  const trimmed = isoUtc.trim();
  if (!trimmed) {
    return { hasValidDate: false, formatted: null };
  }

  // Exige formato ISO com data + hora (evita strings arbitrárias aceitas por Date.parse)
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed)) {
    return { hasValidDate: false, formatted: null };
  }

  try {
    const date = new Date(trimmed);
    const ms = date.getTime();
    if (!Number.isFinite(ms) || Number.isNaN(ms)) {
      return { hasValidDate: false, formatted: null };
    }

    const parts = SAO_PAULO_FORMATTER.formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value ?? "";

    const day = get("day");
    const month = get("month");
    const year = get("year");
    const rawHour = get("hour");
    const hour = rawHour === "24" ? "00" : rawHour;
    const minute = get("minute");

    if (!day || !month || !year || !hour || !minute) {
      return { hasValidDate: false, formatted: null };
    }

    return {
      hasValidDate: true,
      formatted: `${day}/${month}/${year} ${hour}:${minute}`,
    };
  } catch {
    return { hasValidDate: false, formatted: null };
  }
}

export function parseTrialQuotaExceededBody(
  status: number,
  rawJson: unknown
): TrialQuotaExceededPayload | null {
  if (status !== 403 || !rawJson || typeof rawJson !== "object") {
    return null;
  }

  const obj = rawJson as Record<string, unknown>;
  const code =
    typeof obj.code === "string"
      ? obj.code
      : typeof obj.errorCode === "string"
        ? obj.errorCode
        : null;

  if (code !== "TRIAL_QUOTA_EXCEEDED") {
    return null;
  }

  const opRaw =
    typeof obj.operationType === "string"
      ? obj.operationType.trim().toUpperCase()
      : "PDF";
  const operationType: TrialQuotaOperationType = opRaw === "IA" ? "IA" : "PDF";

  const limit =
    typeof obj.limit === "number" && Number.isFinite(obj.limit) && obj.limit >= 1
      ? Math.floor(obj.limit)
      : operationType === "IA"
        ? 3
        : 5;

  const usedCount =
    typeof obj.usedCount === "number" &&
    Number.isFinite(obj.usedCount) &&
    obj.usedCount >= 0
      ? Math.floor(obj.usedCount)
      : limit;

  const fallbackMsg = `Você atingiu o limite inicial de ${limit} operações de ${operationType} dos primeiros 7 dias da assinatura. O limite normal do seu plano será liberado a partir do 8º dia.`;

  const message =
    typeof obj.message === "string" && obj.message.trim().length > 0
      ? obj.message.trim()
      : fallbackMsg;

  const trialEndsAtUtc =
    typeof obj.trialEndsAtUtc === "string" ? obj.trialEndsAtUtc : null;

  return {
    code: "TRIAL_QUOTA_EXCEEDED",
    message,
    operationType,
    limit,
    usedCount,
    trialEndsAtUtc,
  };
}

/**
 * Monta a mensagem final exibida ao usuário (Req 2.3, 2.5).
 * Com data válida, inclui a data/hora formatada em America/Sao_Paulo.
 * Sem data válida, omite a data mantendo limite, tipo e informação do 8º dia.
 */
export function buildTrialQuotaDisplayMessage(
  payload: TrialQuotaExceededPayload
): string {
  const { hasValidDate, formatted } = formatTrialReleaseDate(
    payload.trialEndsAtUtc
  );

  const baseMessage = payload.message.trim();
  if (hasValidDate && formatted) {
    return `${baseMessage} Liberação prevista para ${formatted}.`;
  }

  return baseMessage;
}
