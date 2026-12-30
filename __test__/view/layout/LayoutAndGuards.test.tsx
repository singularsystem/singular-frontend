import React from "react";
import { render, screen, waitFor } from "@testing-library/react";

let mockPathname = "/";
const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
}));

let mockAuthValue: any = {
  token: null,
  isAuthenticated: false,
  isLoading: false,
  user: null,
  logout: jest.fn(),
  fetchUser: jest.fn(),
  login: jest.fn(),
  setupAutoLogout: jest.fn(),
};

jest.mock("@/contexts/auth-context", () => {
  const actual = jest.requireActual("@/contexts/auth-context");
  return {
    ...actual,
    useAuth: () => mockAuthValue,
  };
});

let mockPlanStatus: any = {
  isBlocked: false,
  isReadOnly: false,
  status: "Active",
};

jest.mock("@/source/view-model/plan", () => ({
  usePlanStatus: () => mockPlanStatus,
}));

jest.mock("@/components/dashboard-nav", () => ({
  DashboardNav: () => <nav data-testid="dashboard-nav">Sidebar</nav>,
}));

jest.mock("@/components/dashboard-header", () => ({
  DashboardHeader: () => <header data-testid="dashboard-header">Header</header>,
}));

jest.mock("@/source/view/components/plan/PlanBlockedScreen", () => ({
  PlanBlockedScreen: () => <div data-testid="plan-blocked">Blocked</div>,
}));

jest.mock("@/source/view/components/plan/PlanStatusBanner", () => ({
  PlanStatusBanner: () => <div data-testid="plan-banner">Banner</div>,
}));

import { LayoutWithSidebar } from "@/components/layout-with-sidebar";
import { PasswordChangeGuard } from "@/components/password-change-guard";
import { AuthGuard } from "@/components/protected-route";
import { AuthProvider, useAuth as useRealAuth } from "@/contexts/auth-context";

describe("Layout e Guards (Task 9.5)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPathname = "/";
    mockAuthValue = {
      token: null,
      isAuthenticated: false,
      isLoading: false,
      user: null,
      logout: jest.fn(),
      fetchUser: jest.fn(),
    };
    mockPlanStatus = {
      isBlocked: false,
      isReadOnly: false,
      status: "Active",
    };
  });

  it.each(["/primeiro-acesso", "/recuperar-senha", "/recuperar-senha/redefinir"])(
    "LayoutWithSidebar renders public route %s without AuthGuard and without sidebar",
    (route) => {
      mockPathname = route;
      render(
        <LayoutWithSidebar>
          <div data-testid="page-body">Conteudo Publico</div>
        </LayoutWithSidebar>
      );

      expect(screen.getByTestId("page-body")).toBeTruthy();
      expect(screen.queryByTestId("dashboard-nav")).toBeNull();
      expect(mockPush).not.toHaveBeenCalled();
    }
  );

  it("LayoutWithSidebar exempts /checkout/retorno from PlanBlockedScreen when Suspended", () => {
    mockPathname = "/checkout/retorno";
    mockAuthValue = {
      token: "tok",
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u1", planStatus: "Suspended" },
      logout: jest.fn(),
    };
    mockPlanStatus = {
      isBlocked: true,
      isReadOnly: true,
      status: "Suspended",
    };

    render(
      <LayoutWithSidebar>
        <div data-testid="checkout-return-body">Retorno Checkout</div>
      </LayoutWithSidebar>
    );

    expect(screen.getByTestId("checkout-return-body")).toBeTruthy();
    expect(screen.queryByTestId("plan-blocked")).toBeNull();
  });

  it("PasswordChangeGuard does not redirect to /dashboard on /primeiro-acesso when mustChangePassword=false", async () => {
    mockPathname = "/primeiro-acesso";
    mockAuthValue = {
      token: "tok",
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u1", mustChangePassword: false },
    };

    render(
      <PasswordChangeGuard>
        <div data-testid="first-access-child">First Access</div>
      </PasswordChangeGuard>
    );

    await waitFor(() => {
      expect(screen.getByTestId("first-access-child")).toBeTruthy();
    });
    expect(mockReplace).not.toHaveBeenCalledWith("/dashboard");
  });

  it("PasswordChangeGuard redirects mustChangePassword=true away from protected routes to /primeiro-acesso", async () => {
    mockPathname = "/dashboard";
    mockAuthValue = {
      token: "tok",
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u1", mustChangePassword: true },
    };

    render(
      <PasswordChangeGuard>
        <div>Dashboard</div>
      </PasswordChangeGuard>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/primeiro-acesso");
    });
  });

  it("AuthGuard redirects unauthenticated users on /checkout/retorno with encoded next param", async () => {
    mockPathname = "/checkout/retorno";
    mockAuthValue = {
      token: null,
      isAuthenticated: false,
      isLoading: false,
      user: null,
      logout: jest.fn(),
    };

    render(
      <AuthGuard>
        <div>Retorno</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/login?next=%2Fcheckout%2Fretorno");
    });
  });

  it("AuthProvider does not push /login after logout on /primeiro-acesso", async () => {
    mockPathname = "/primeiro-acesso";
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
    } as unknown as Response);

    const RealAuthCtx = jest.requireActual("@/contexts/auth-context");
    const TriggerLogout = () => {
      const ctx = RealAuthCtx.useAuth();
      React.useEffect(() => {
        ctx.logout();
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);
      return <div data-testid="auth-child">OK</div>;
    };

    render(
      <AuthProvider>
        <TriggerLogout />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth-child")).toBeTruthy();
    });

    expect(mockPush).not.toHaveBeenCalledWith("/login");
    global.fetch = originalFetch;
    void useRealAuth;
  });

  it("LayoutWithSidebar renders skip link targeting #main-content on authenticated routes", async () => {
    mockPathname = "/dashboard";
    mockAuthValue = {
      token: "valid-token",
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u1", roles: ["Teacher"] },
      logout: jest.fn(),
      fetchUser: jest.fn(),
    };

    const { container } = render(
      <LayoutWithSidebar>
        <div data-testid="dash-content">Painel</div>
      </LayoutWithSidebar>
    );

    await waitFor(() => {
      expect(screen.getByTestId("dash-content")).toBeTruthy();
    });

    const skipLink = container.querySelector('a[href="#main-content"]');
    expect(skipLink).not.toBeNull();
    expect(skipLink?.textContent).toBe("Pular para o conteúdo principal");
    expect(container.querySelector("main#main-content")).not.toBeNull();
  });
});
