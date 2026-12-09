import { formatPlanLabel } from "@/source/view-model/checkout-retorno/useCheckoutReturnViewModel";

export const REFUND_URL = "https://reembolso.kiwify.com.br";
export const SUPPORT_EMAIL = "singularsystemm@gmail.com";

export type SubscriptionTone = "success" | "warning" | "danger" | "neutral";

export interface SubscriptionInfoInput {
  planType?: string | null;
  planStatus?: string | null;
  planEndDate?: string | null;
}

export interface SubscriptionInfo {
  /** false para contas sem plano privado (Público/legado): a seção não é exibida. */
  visible: boolean;
  planLabel: string;
  statusLabel: string;
  statusTone: SubscriptionTone;
  /** "Próxima renovação" ou "Acesso até" conforme o status; null quando a data é inválida ou ausente. */
  dateLabel: string | null;
  dateValue: string | null;
}

const PRIVATE_PLANS = new Set(["Standard", "Golden", "Empresa"]);

const STATUS_MAP: Record<string, { label: string; tone: SubscriptionTone }> = {
  Active: { label: "Ativa", tone: "success" },
  PastDue: { label: "Pagamento em atraso", tone: "warning" },
  Suspended: { label: "Suspensa", tone: "danger" },
  Cancelled: { label: "Cancelada", tone: "danger" },
};

/** Formata uma data ISO como dd/MM/yyyy em UTC. Retorna null se a data for ausente ou inválida. */
export function formatSubscriptionDate(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return null;

  const d = new Date(time);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getSubscriptionInfo(input: SubscriptionInfoInput): SubscriptionInfo {
  const planType = input.planType ?? "";
  const visible = PRIVATE_PLANS.has(planType);

  const status = STATUS_MAP[input.planStatus ?? ""] ?? {
    label: "Indisponível",
    tone: "neutral" as SubscriptionTone,
  };

  const dateValue = formatSubscriptionDate(input.planEndDate);
  const isActive = input.planStatus === "Active";

  return {
    visible,
    planLabel: formatPlanLabel(planType || null),
    statusLabel: status.label,
    statusTone: status.tone,
    dateLabel: dateValue ? (isActive ? "Próxima renovação" : "Acesso até") : null,
    dateValue,
  };
}

/** Link mailto para o suporte. Não inclui dados pessoais do usuário. */
export function buildSupportMailto(): string {
  const subject = encodeURIComponent("Assinatura Singular System");
  return `mailto:${SUPPORT_EMAIL}?subject=${subject}`;
}
