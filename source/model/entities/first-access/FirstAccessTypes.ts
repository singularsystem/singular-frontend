export interface CompleteFirstAccessRequestDTO {
  email: string;
  token: string;
  newPassword: string;
}

export interface ResetPasswordWithTokenRequestDTO {
  email: string;
  token: string;
  newPassword: string;
}

export interface FirstAccessResendRequestDTO {
  email: string;
}

export interface ForgotPasswordRequestDTO {
  email: string;
}

export interface ApiResponseEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface CompleteFirstAccessErrorData {
  canResend?: boolean;
  expiredOrInvalidToken?: boolean;
}

export interface CheckoutPendingRecord {
  planType: string;
  planStatus: string;
  startedAt: number; // epoch ms
}

export type PasswordRuleId =
  | "minLength"
  | "digit"
  | "lowercase"
  | "nonAlphanumeric";

export type FirstAccessLinkParseResult =
  | { status: "complete"; token: string; email: string }
  | { status: "incomplete"; incomplete: true }
  | { status: "absent"; absent: true };

export type FirstAccessMode =
  | "loading-auth"
  | "link"
  | "forced-change"
  | "redirect-dashboard"
  | "invalid";

export type FirstAccessSubmissionStatus =
  | "idle"
  | "submitting"
  | "success"
  | "token-invalid"
  | "password-error"
  | "network-error";

export interface RawFirstAccessApiResponse {
  status?: number;
  body?: ApiResponseEnvelope<CompleteFirstAccessErrorData> | null;
  networkError?: boolean;
  timeout?: boolean;
}

export interface ClassifiedFirstAccessResponse {
  state: "success" | "token-invalid" | "password-error" | "network-error";
  message: string;
  canResend: boolean;
}

export interface ResendEmailApiResult {
  outcome: "success" | "rate-limited" | "error";
  message: string;
  retryAfterSeconds?: number;
}
