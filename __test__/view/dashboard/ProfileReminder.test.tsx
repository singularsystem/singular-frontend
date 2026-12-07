import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

let mockAuth = {
  token: "jwt-token",
  user: { id: "user-123" },
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuth,
}));

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({ secureFetch: jest.fn() }),
}));

import { useProfileReminderViewModel } from "@/source/view-model/dashboard/useProfileReminderViewModel";
import { ProfileReminderBanner } from "@/source/view/components/dashboard/ProfileReminderBanner";

function Harness({
  getProfile,
}: {
  getProfile: () => Promise<{ id?: string; displayName: string }>;
}) {
  const { showReminder, dismissReminder } = useProfileReminderViewModel({
    getProfile,
  });

  if (!showReminder) return <div data-testid="no-reminder" />;
  return <ProfileReminderBanner onDismiss={dismissReminder} />;
}

describe("Aviso de perfil profissional incompleto (Task 14.2)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockAuth = { token: "jwt-token", user: { id: "user-123" } };
  });

  it("shows banner with link to /perfil when issuer profile Id is empty", async () => {
    const getProfile = jest.fn().mockResolvedValue({
      id: "00000000-0000-0000-0000-000000000000",
      displayName: "Profissional",
    });

    render(<Harness getProfile={getProfile} />);

    await waitFor(() => {
      expect(screen.getByText("Completar perfil profissional")).toBeTruthy();
    });

    const link = screen.getByRole("link", {
      name: "Completar perfil profissional",
    });
    expect(link.getAttribute("href")).toBe("/perfil");
  });

  it("hides banner when issuer profile Id is populated", async () => {
    const getProfile = jest.fn().mockResolvedValue({
      id: "11111111-2222-3333-4444-555555555555",
      displayName: "Profª Maria",
    });

    render(<Harness getProfile={getProfile} />);

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalled();
    });
    expect(screen.queryByText("Completar perfil profissional")).toBeNull();
  });

  it("persists dismissal in localStorage per user without PII", async () => {
    const getProfile = jest.fn().mockResolvedValue({
      id: "00000000-0000-0000-0000-000000000000",
      displayName: "Profissional",
    });

    const { unmount } = render(<Harness getProfile={getProfile} />);

    await waitFor(() => {
      expect(screen.getByText("Dispensar")).toBeTruthy();
    });

    fireEvent.click(screen.getByText("Dispensar"));
    expect(screen.queryByText("Completar perfil profissional")).toBeNull();
    expect(
      window.localStorage.getItem("singular:profile_reminder_dismissed:user-123")
    ).toBe("1");

    unmount();

    render(<Harness getProfile={getProfile} />);
    await waitFor(() => {
      expect(getProfile).toHaveBeenCalledTimes(2);
    });
    expect(screen.queryByText("Completar perfil profissional")).toBeNull();
  });

  it("silently omits banner without visible error when getProfile fails", async () => {
    const getProfile = jest.fn().mockRejectedValue(new Error("500 Internal"));

    render(<Harness getProfile={getProfile} />);

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalled();
    });

    expect(screen.queryByText("Completar perfil profissional")).toBeNull();
    expect(screen.queryByText(/500|erro/i)).toBeNull();
  });
});
