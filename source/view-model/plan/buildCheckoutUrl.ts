import type { CheckoutEnvVars } from "@/source/infrastructure/common/config/env";

export type CheckoutPlanName = "Standard" | "Golden" | "Empresa";
export type CheckoutTargetProduct = "Standard" | "Golden" | "Empresa" | "none";

export type CheckoutBlockReason =
  | "quota"
  | "feature"
  | "featureUnavailable"
  | "userLimit"
  | "regularize-pastdue"
  | "regularize-suspended"
  | "pastDue"
  | "suspended"
  | "cancelled"
  | "direct"
  | null;

export interface CheckoutSelectorInput {
  planoAtual: CheckoutPlanName | string | null | undefined;
  motivoBloqueio: CheckoutBlockReason | string | null | undefined;
  estadoAssinatura?:
    | "Active"
    | "PastDue"
    | "Suspended"
    | "Cancelled"
    | string
    | null;
  variaveis: Partial<CheckoutEnvVars>;
  emailConta?: string | null;
  /**
   * Ciclo de cobrança dos planos individuais (Standard/Golden).
   * Ausente = "mensal" (comportamento original, inclusive fallback para
   * NEXT_PUBLIC_CHECKOUT_URL). Trimestral/anual usam SOMENTE a variável do
   * ciclo, sem fallback. Não se aplica ao Empresa.
   */
  cicloCobranca?: CheckoutBillingCycle | null;
}

export type CheckoutBillingCycle = "mensal" | "trimestral" | "anual";

export interface CheckoutSelectorResult {
  url: string | null;
  targetProduct: CheckoutTargetProduct;
  isRegularize: boolean;
  usedBillingUrl: boolean;
  needsNewSubscriptionWarning: boolean;
}

export const CHECKOUT_URL_MAX_LENGTH = 2048;

export function validateCheckoutUrl(raw?: string | null): string | null {
  if (typeof raw !== "string") {
    return null;
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > CHECKOUT_URL_MAX_LENGTH) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol.toLowerCase() !== "https:") {
      return null;
    }
    if (!parsed.hostname) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

function isKnownPlan(value: unknown): value is CheckoutPlanName {
  return value === "Standard" || value === "Golden" || value === "Empresa";
}

function resolveProductUrl(
  product: CheckoutPlanName,
  variaveis: Partial<CheckoutEnvVars>,
  ciclo?: CheckoutBillingCycle | string | null
): string | null {
  if (
    (product === "Standard" || product === "Golden") &&
    ciclo !== undefined &&
    ciclo !== null &&
    ciclo !== "mensal"
  ) {
    // Ciclo não mensal: somente a variável do ciclo. Sem fallback para o link
    // mensal nem para NEXT_PUBLIC_CHECKOUT_URL (venderia o produto errado).
    let cycleRaw: string | undefined;
    if (ciclo === "trimestral") {
      cycleRaw =
        product === "Standard"
          ? variaveis.standardTrimestral
          : variaveis.goldenTrimestral;
    } else if (ciclo === "anual") {
      cycleRaw =
        product === "Standard" ? variaveis.standardAnual : variaveis.goldenAnual;
    } else {
      // Ciclo desconhecido: não arriscar vender outro produto.
      return null;
    }
    return validateCheckoutUrl(cycleRaw);
  }

  const specificRaw =
    product === "Standard"
      ? variaveis.standard
      : product === "Golden"
        ? variaveis.golden
        : variaveis.empresa;

  const specificValid = validateCheckoutUrl(specificRaw);
  if (specificValid) {
    return specificValid;
  }

  return validateCheckoutUrl(variaveis.fallback);
}

function applyEmailAndStripPii(
  baseUrl: string,
  emailConta?: string | null
): string | null {
  try {
    const parsed = new URL(baseUrl);
    const trimmedEmail =
      typeof emailConta === "string" ? emailConta.trim() : "";
    const hasEmail = trimmedEmail.length > 0;

    const entries: Array<[string, string]> = [];
    let emailInserted = false;
    let mutated = false;

    for (const [key, value] of parsed.searchParams.entries()) {
      const lowerKey = key.toLowerCase();
      if (lowerKey === "cpf" || lowerKey === "phone") {
        mutated = true;
        continue;
      }

      if (lowerKey === "email") {
        mutated = true;
        if (hasEmail && !emailInserted) {
          entries.push(["email", trimmedEmail]);
          emailInserted = true;
        }
        continue;
      }

      entries.push([key, value]);
    }

    if (hasEmail && !emailInserted) {
      entries.push(["email", trimmedEmail]);
      mutated = true;
    }

    if (!mutated) {
      return baseUrl;
    }

    const query = entries
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");

    const originAndPath = `${parsed.origin}${parsed.pathname}`;
    const hash = parsed.hash || "";
    return query.length > 0
      ? `${originAndPath}?${query}${hash}`
      : `${originAndPath}${hash}`;
  } catch {
    return null;
  }
}

export function buildCheckoutUrl(
  input: CheckoutSelectorInput
): CheckoutSelectorResult {
  try {
    const variaveis = input?.variaveis ?? {};
    const planoAtual = input?.planoAtual;
    const motivo = input?.motivoBloqueio ?? null;
    const estado = input?.estadoAssinatura ?? null;

    const isPastDue =
      estado === "PastDue" ||
      motivo === "regularize-pastdue" ||
      motivo === "pastDue";
    const isSuspended =
      estado === "Suspended" ||
      motivo === "regularize-suspended" ||
      motivo === "suspended";
    const isRegularize = isPastDue || isSuspended;

    if (isRegularize) {
      const targetProduct: CheckoutTargetProduct = isKnownPlan(planoAtual)
        ? planoAtual
        : "none";

      const billingUrl = validateCheckoutUrl(variaveis.billing);
      if (billingUrl) {
        const finalUrl = applyEmailAndStripPii(billingUrl, input.emailConta);
        return {
          url: finalUrl,
          targetProduct,
          isRegularize: true,
          usedBillingUrl: true,
          needsNewSubscriptionWarning: false,
        };
      }

      if (targetProduct === "none") {
        return {
          url: null,
          targetProduct: "none",
          isRegularize: true,
          usedBillingUrl: false,
          needsNewSubscriptionWarning: false,
        };
      }

      const planCheckoutUrl = resolveProductUrl(targetProduct, variaveis);
      const finalUrl = planCheckoutUrl
        ? applyEmailAndStripPii(planCheckoutUrl, input.emailConta)
        : null;

      return {
        url: finalUrl,
        targetProduct,
        isRegularize: true,
        usedBillingUrl: false,
        needsNewSubscriptionWarning: Boolean(finalUrl && isPastDue),
      };
    }

    let targetProduct: CheckoutTargetProduct = "none";

    if (motivo === "direct") {
      targetProduct = isKnownPlan(planoAtual) ? planoAtual : "none";
    } else if (planoAtual === "Standard") {
      if (motivo === "quota") {
        targetProduct = "Golden";
      } else if (
        motivo === "feature" ||
        motivo === "featureUnavailable" ||
        motivo === "userLimit"
      ) {
        targetProduct = "Empresa";
      } else {
        targetProduct = "none";
      }
    } else if (planoAtual === "Golden") {
      if (
        motivo === "feature" ||
        motivo === "featureUnavailable" ||
        motivo === "userLimit"
      ) {
        targetProduct = "Empresa";
      } else {
        targetProduct = "none";
      }
    } else {
      targetProduct = "none";
    }

    if (targetProduct === "none") {
      return {
        url: null,
        targetProduct: "none",
        isRegularize: false,
        usedBillingUrl: false,
        needsNewSubscriptionWarning: false,
      };
    }

    const baseUrl = resolveProductUrl(
      targetProduct,
      variaveis,
      input.cicloCobranca
    );
    if (!baseUrl) {
      return {
        url: null,
        targetProduct,
        isRegularize: false,
        usedBillingUrl: false,
        needsNewSubscriptionWarning: false,
      };
    }

    const finalUrl = applyEmailAndStripPii(baseUrl, input.emailConta);
    return {
      url: finalUrl,
      targetProduct,
      isRegularize: false,
      usedBillingUrl: false,
      needsNewSubscriptionWarning: false,
    };
  } catch {
    return {
      url: null,
      targetProduct: "none",
      isRegularize: false,
      usedBillingUrl: false,
      needsNewSubscriptionWarning: false,
    };
  }
}
