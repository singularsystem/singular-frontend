export interface CheckoutEnvVars {
  /** Standard ciclo mensal (NEXT_PUBLIC_CHECKOUT_URL_STANDARD). */
  standard: string;
  /** Golden ciclo mensal (NEXT_PUBLIC_CHECKOUT_URL_GOLDEN). */
  golden: string;
  empresa: string;
  billing: string;
  fallback: string;
  /** Standard ciclo trimestral (NEXT_PUBLIC_CHECKOUT_URL_STANDARD_TRIMESTRAL). */
  standardTrimestral: string;
  /** Standard ciclo anual (NEXT_PUBLIC_CHECKOUT_URL_STANDARD_ANUAL). */
  standardAnual: string;
  /** Golden ciclo trimestral (NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_TRIMESTRAL). */
  goldenTrimestral: string;
  /** Golden ciclo anual (NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_ANUAL). */
  goldenAnual: string;
}

let overrides: Partial<{
  apiUrl: string;
  checkoutUrl: string;
  checkoutUrlStandard: string;
  checkoutUrlGolden: string;
  checkoutUrlEmpresa: string;
  checkoutUrlStandardTrimestral: string;
  checkoutUrlStandardAnual: string;
  checkoutUrlGoldenTrimestral: string;
  checkoutUrlGoldenAnual: string;
  billingUrl: string;
}> = {};

export const env = {
  get apiUrl(): string {
    return overrides.apiUrl !== undefined
      ? overrides.apiUrl
      : process.env.NEXT_PUBLIC_API_URL || "";
  },
  set apiUrl(value: string) {
    overrides.apiUrl = value;
  },
  get checkoutUrl(): string {
    return overrides.checkoutUrl !== undefined
      ? overrides.checkoutUrl
      : process.env.NEXT_PUBLIC_CHECKOUT_URL || "";
  },
  set checkoutUrl(value: string) {
    overrides.checkoutUrl = value;
  },
  get checkoutUrlStandard(): string {
    return overrides.checkoutUrlStandard !== undefined
      ? overrides.checkoutUrlStandard
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_STANDARD || "";
  },
  set checkoutUrlStandard(value: string) {
    overrides.checkoutUrlStandard = value;
  },
  get checkoutUrlGolden(): string {
    return overrides.checkoutUrlGolden !== undefined
      ? overrides.checkoutUrlGolden
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_GOLDEN || "";
  },
  set checkoutUrlGolden(value: string) {
    overrides.checkoutUrlGolden = value;
  },
  get checkoutUrlEmpresa(): string {
    return overrides.checkoutUrlEmpresa !== undefined
      ? overrides.checkoutUrlEmpresa
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_EMPRESA || "";
  },
  set checkoutUrlEmpresa(value: string) {
    overrides.checkoutUrlEmpresa = value;
  },
  get checkoutUrlStandardTrimestral(): string {
    return overrides.checkoutUrlStandardTrimestral !== undefined
      ? overrides.checkoutUrlStandardTrimestral
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_STANDARD_TRIMESTRAL || "";
  },
  set checkoutUrlStandardTrimestral(value: string) {
    overrides.checkoutUrlStandardTrimestral = value;
  },
  get checkoutUrlStandardAnual(): string {
    return overrides.checkoutUrlStandardAnual !== undefined
      ? overrides.checkoutUrlStandardAnual
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_STANDARD_ANUAL || "";
  },
  set checkoutUrlStandardAnual(value: string) {
    overrides.checkoutUrlStandardAnual = value;
  },
  get checkoutUrlGoldenTrimestral(): string {
    return overrides.checkoutUrlGoldenTrimestral !== undefined
      ? overrides.checkoutUrlGoldenTrimestral
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_TRIMESTRAL || "";
  },
  set checkoutUrlGoldenTrimestral(value: string) {
    overrides.checkoutUrlGoldenTrimestral = value;
  },
  get checkoutUrlGoldenAnual(): string {
    return overrides.checkoutUrlGoldenAnual !== undefined
      ? overrides.checkoutUrlGoldenAnual
      : process.env.NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_ANUAL || "";
  },
  set checkoutUrlGoldenAnual(value: string) {
    overrides.checkoutUrlGoldenAnual = value;
  },
  get billingUrl(): string {
    return overrides.billingUrl !== undefined
      ? overrides.billingUrl
      : process.env.NEXT_PUBLIC_BILLING_URL || "";
  },
  set billingUrl(value: string) {
    overrides.billingUrl = value;
  },
  resetOverrides(): void {
    overrides = {};
  },
  getCheckoutVars(): CheckoutEnvVars {
    return {
      standard: this.checkoutUrlStandard,
      golden: this.checkoutUrlGolden,
      empresa: this.checkoutUrlEmpresa,
      billing: this.billingUrl,
      fallback: this.checkoutUrl,
      standardTrimestral: this.checkoutUrlStandardTrimestral,
      standardAnual: this.checkoutUrlStandardAnual,
      goldenTrimestral: this.checkoutUrlGoldenTrimestral,
      goldenAnual: this.checkoutUrlGoldenAnual,
    };
  },
};
