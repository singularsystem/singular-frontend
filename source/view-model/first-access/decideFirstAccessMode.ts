import type { FirstAccessMode } from "@/source/model/entities/first-access/FirstAccessTypes";

export interface DecideFirstAccessModeInput {
  hasCompleteLink: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  mustChangePassword: boolean;
}

export function decideFirstAccessMode(
  input: DecideFirstAccessModeInput
): FirstAccessMode {
  if (input.isLoading) {
    return "loading-auth";
  }

  if (input.hasCompleteLink) {
    return "link";
  }

  if (input.isAuthenticated) {
    return input.mustChangePassword ? "forced-change" : "redirect-dashboard";
  }

  return "invalid";
}
