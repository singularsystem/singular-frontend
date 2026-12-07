import type { PasswordRuleId } from "@/source/model/entities/first-access/FirstAccessTypes";

export const PASSWORD_REQUIRED_LENGTH = 6;

export const PASSWORD_RULE_LABELS: Record<PasswordRuleId, string> = {
  minLength: `Mínimo de ${PASSWORD_REQUIRED_LENGTH} caracteres`,
  digit: "Pelo menos um número",
  lowercase: "Pelo menos uma letra minúscula",
  nonAlphanumeric: "Pelo menos um caractere especial",
};

export interface PasswordValidationResult {
  valid: boolean;
  failedRules: PasswordRuleId[];
}

export function validatePasswordRule(password: string): PasswordValidationResult {
  const value = typeof password === "string" ? password : "";
  const failedRules: PasswordRuleId[] = [];

  if (value.length < PASSWORD_REQUIRED_LENGTH) {
    failedRules.push("minLength");
  }
  if (!/[0-9]/.test(value)) {
    failedRules.push("digit");
  }
  if (!/[a-z]/.test(value)) {
    failedRules.push("lowercase");
  }
  if (!/[^a-zA-Z0-9]/.test(value)) {
    failedRules.push("nonAlphanumeric");
  }

  return {
    valid: failedRules.length === 0,
    failedRules,
  };
}
