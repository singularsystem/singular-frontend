import React from "react";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { DashboardUsageBlock } from "@/source/view/components/dashboard/DashboardUsageBlock";
import { getDashboardVisibility } from "@/source/view-model/dashboard/getDashboardVisibility";
import { DASHBOARD_TEXTS } from "@/source/model/entities/dashboard/DashboardTexts";
import type { AuthUser } from "@/types/usuario";

let mockUser: AuthUser | null = null;
const mockSecureFetch = jest.fn();
const mockToast = jest.fn();

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: mockUser,
    isLoading: false,
    token: "fake-token",
    logout: jest.fn(),
  }),
}));

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({
    secureFetch: mockSecureFetch,
  }),
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: (args: unknown) => mockToast(args),
}));

function setAuthUser(
  planType: AuthUser["planType"],
  planStatus: AuthUser["planStatus"],
  roles: string[],
  quotaDocuments = 0,
  quotaUsed = 0,
) {
  mockUser = {
    id: "u-1",
    userName: "u",
    fullName: "Teste",
    email: "t@t.com",
    roles,
    state: "",
    city: "",
    schoolID: null,
    schoolName: "",
    dateOfBirth: "1990-01-01",
    sex: "Feminino",
    age: 36,
    address: "",
    lastLogin: null,
    status: "Active",
    mustChangePassword: false,
    localLastLogin: "",
    formattedDateOfBirth: "01/01/1990",
    planType,
    planStatus,
    quotaDocuments,
    quotaUsed,
  };
}

describe("DashboardUsageBlock", () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test("omitiu bloco completamente para Plano Público e Admin", () => {
    setAuthUser("Publico", "Active", ["Secretary"], 0, 0);
    const pubVis = getDashboardVisibility("Publico", ["Secretary"]);
    const { container: c1 } = render(
      <DashboardUsageBlock
        visibility={pubVis}
        planType="Publico"
        planStatus="Active"
        roles={["Secretary"]}
      />,
    );
    expect(c1.firstChild).toBeNull();

    setAuthUser(undefined, undefined, ["Admin"], 0, 0);
    const admVis = getDashboardVisibility(undefined, ["Admin"]);
    const { container: c2 } = render(
      <DashboardUsageBlock
        visibility={admVis}
        planType={undefined}
        planStatus={undefined}
        roles={["Admin"]}
      />,
    );
    expect(c2.firstChild).toBeNull();
    expect(mockSecureFetch).not.toHaveBeenCalled();
  });

  test("Standard exibe QuotaIndicator e status com role=status e aria-live, operável por teclado", () => {
    setAuthUser("Standard", "Active", ["Teacher"], 20, 7);
    const vis = getDashboardVisibility("Standard", ["Teacher"]);

    render(
      <DashboardUsageBlock
        visibility={vis}
        planType="Standard"
        planStatus="Active"
        roles={["Teacher"]}
      />,
    );

    expect(screen.getByText("7 de 20 alunos")).toBeTruthy();
    const statusNodes = screen.getAllByRole("status");
    const liveStatus = statusNodes.find((el) => el.getAttribute("aria-live") === "polite");
    expect(liveStatus).toBeTruthy();
    expect(liveStatus?.textContent).toContain(DASHBOARD_TEXTS.usage.status.Active);
    expect(liveStatus?.getAttribute("tabindex")).toBe("0");
    expect(mockSecureFetch).not.toHaveBeenCalled();
  });

  test("Golden omite cota de alunos (quotaDocuments=0) e mantém status", () => {
    setAuthUser("Golden", "PastDue", ["Teacher"], 0, 12);
    const vis = getDashboardVisibility("Golden", ["Teacher"]);

    render(
      <DashboardUsageBlock
        visibility={vis}
        planType="Golden"
        planStatus="PastDue"
        roles={["Teacher"]}
      />,
    );

    expect(screen.queryByText(/de 0 alunos/)).toBeNull();
    expect(screen.getByText(/Pagamento pendente/)).toBeTruthy();
    expect(mockSecureFetch).not.toHaveBeenCalled();
  });

  test("Empresa com SchoolAdmin exibe skeleton durante carregamento e depois X de Y usuários", async () => {
    let resolveFetch!: (val: unknown) => void;
    mockSecureFetch.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );

    setAuthUser("Empresa", "Active", ["SchoolAdmin"], 0, 0);
    const vis = getDashboardVisibility("Empresa", ["SchoolAdmin"]);

    render(
      <DashboardUsageBlock
        visibility={vis}
        planType="Empresa"
        planStatus="Active"
        roles={["SchoolAdmin"]}
      />,
    );

    expect(screen.getByTestId("school-users-skeleton")).toBeTruthy();
    expect(mockSecureFetch).toHaveBeenCalledTimes(1);

    resolveFetch({
      ok: true,
      json: async () => ({ data: { items: [], summary: { used: 3, max: 10 } }, total: 0 }),
    });

    await waitFor(() => {
      expect(screen.getByText("3 de 10 usuários")).toBeTruthy();
    });
    expect(screen.queryByTestId("school-users-skeleton")).toBeNull();
  });

  test("Empresa sem SchoolAdmin não chama GET /users/school e omite contador", () => {
    setAuthUser("Empresa", "Active", ["Teacher"], 0, 0);
    const vis = getDashboardVisibility("Empresa", ["Teacher"]);

    render(
      <DashboardUsageBlock
        visibility={vis}
        planType="Empresa"
        planStatus="Active"
        roles={["Teacher"]}
      />,
    );

    expect(mockSecureFetch).not.toHaveBeenCalled();
    expect(screen.queryByText(/usuários/)).toBeNull();
    expect(screen.queryByTestId("school-users-skeleton")).toBeNull();
  });

  test("falha em GET /users/school omite contador silenciosamente sem toast", async () => {
    mockSecureFetch.mockRejectedValueOnce(new Error("Network error"));
    setAuthUser("Empresa", "Active", ["SchoolAdmin"], 0, 0);
    const vis = getDashboardVisibility("Empresa", ["SchoolAdmin"]);

    render(
      <DashboardUsageBlock
        visibility={vis}
        planType="Empresa"
        planStatus="Active"
        roles={["SchoolAdmin"]}
      />,
    );

    await waitFor(() => {
      expect(screen.queryByTestId("school-users-skeleton")).toBeNull();
    });
    expect(screen.queryByText(/usuários/)).toBeNull();
    expect(mockToast).not.toHaveBeenCalled();
  });
});
