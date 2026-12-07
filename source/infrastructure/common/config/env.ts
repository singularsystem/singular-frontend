export interface CheckoutEnvVars {
  standard: string;
  golden: string;
  empresa: string;
  billing: string;
  fallback: string;
}

let overrides: Partial<{
  apiUrl: string;
  checkoutUrl: string;
  checkoutUrlStandard: string;
  checkoutUrlGolden: string;
  checkoutUrlEmpresa: string;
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
    };
  },
};
