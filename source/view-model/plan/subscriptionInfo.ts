import { formatPlanLabel } from "@/source/view-model/checkout-retorno/useCheckoutReturnViewModel";

export const SUPPORT_EMAIL = "singularsystemm@gmail.com";

/**
 * Reembolso (até 7 dias): portal público da Greenn. Não exige login; o comprador informa o
 * número da fatura (que vem no e-mail de confirmação da compra) e, opcionalmente, o CPF/CNPJ.
 */
export const REFUND_URL = "https://reclamacao.greenn.com.br/";

/**
 * Cancelamento da assinatura pelo comprador: conta da Greenn (login com o e-mail da compra),
 * menu Minhas Compras. O acesso segue até o fim do período já pago.
 */
export const CANCEL_SUBSCRIPTION_URL = "https://adm.greenn.com.br/";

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
  const year = d.getUTCFullYear();
  if (year < 0 || year > 9999) return null;
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = String(year).padStart(4, "0");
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
