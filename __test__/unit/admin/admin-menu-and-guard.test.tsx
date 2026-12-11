import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { DashboardNav } from "@/components/dashboard-nav";
import { AdminRouteGuard } from "@/source/view/components/admin/AdminRouteGuard";

const mockReplace = jest.fn();
const mockPush = jest.fn();

jest.mock("@/source/infrastructure/common/config/features", () => ({
  isNeckbookEnabled: true,
}));

jest.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
}));

jest.mock("@/components/ui/use-toast", () => ({
  toast: jest.fn(),
}));

jest.mock("@/components/brand/brand-logo", () => ({
  BrandLogo: () => <div data-testid="brand-logo" />,
}));

let mockAuthState: any = {
  user: null,
  isLoading: false,
  isAuthenticated: false,
  logout: jest.fn(),
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuthState,
}));

describe("Menu Administração e guarda de rota Admin (Req 17.1-17.6)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("DashboardNav oculta Administração e Neckbook para usuário sem role Admin", () => {
    mockAuthState = {
      isAuthenticated: true,
      isLoading: false,
      logout: jest.fn(),
      user: {
        id: "u-1",
        name: "Prof",
        email: "prof@escola.com",
        roles: ["Professor"],
        planType: "Standard",
        planStatus: "Active",
      },
    };

    render(<DashboardNav isCollapsed={false} onToggle={jest.fn()} />);
    expect(screen.queryByText("Administração")).toBeNull();
    expect(screen.queryByText("Neckbook")).toBeNull();
  });

  test("DashboardNav exibe Administração (/admin/tenants) mantendo Neckbook quando role Admin está presente", () => {
    mockAuthState = {
      isAuthenticated: true,
      isLoading: false,
      logout: jest.fn(),
      user: {
        id: "admin-1",
        name: "Dono",
        email: "admin@singular.com",
        roles: ["Admin"],
        planType: "Publico",
        planStatus: "Active",
      },
    };

    render(<DashboardNav isCollapsed={false} onToggle={jest.fn()} />);
    const adminLink = screen.getByText("Administração").closest("a");
    const neckbookLink = screen.getByText("Neckbook").closest("a");

    expect(adminLink?.getAttribute("href")).toBe("/admin/tenants");
    expect(neckbookLink?.getAttribute("href")).toBe("/admin/neckbook-cotas");
  });

  test("AdminRouteGuard mantém esqueleto e não redireciona quando roles estão indeterminadas", () => {
    mockAuthState = {
      isAuthenticated: true,
      isLoading: true,
      user: null,
    };

    const { rerender } = render(
      <AdminRouteGuard>
        <div data-testid="admin-protected-content">Painel</div>
      </AdminRouteGuard>,
    );

    expect(screen.getByTestId("admin-gate-loading")).toBeTruthy();
    expect(screen.queryByTestId("admin-protected-content")).toBeNull();
    expect(mockReplace).not.toHaveBeenCalled();

    // Autenticado com user ainda sem array de roles carregado
    mockAuthState = {
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u-2", roles: undefined },
    };

    rerender(
      <AdminRouteGuard>
        <div data-testid="admin-protected-content">Painel</div>
      </AdminRouteGuard>,
    );

    expect(screen.getByTestId("admin-gate-loading")).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  test("AdminRouteGuard redireciona para /dashboard sem role Admin e renderiza conteúdo com Admin", async () => {
    mockAuthState = {
      isAuthenticated: true,
      isLoading: false,
      user: { id: "u-3", roles: ["SchoolOwner"] },
    };

    const { rerender } = render(
      <AdminRouteGuard>
        <div data-testid="admin-protected-content">Painel</div>
      </AdminRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    });
    expect(screen.queryByTestId("admin-protected-content")).toBeNull();

    mockAuthState = {
      isAuthenticated: true,
      isLoading: false,
      user: { id: "admin-1", roles: ["Admin"] },
    };

    rerender(
      <AdminRouteGuard>
        <div data-testid="admin-protected-content">Painel</div>
      </AdminRouteGuard>,
    );

    expect(screen.getByTestId("admin-protected-content")).toBeTruthy();
  });
});
