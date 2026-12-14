import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import {
  AdminApiError,
  type AdminOperationResult,
  type AdminTenantEntity,
} from "@/source/model/entities/admin/AdminTenantEntity";
import type { AdminTenantDetailEntity } from "@/source/model/entities/admin/AdminTenantDetailEntity";
import type { IAdminTenantsRepository } from "@/source/model/repositories/admin/IAdminTenantsRepository";
import type { ICheckoutEventsRepository } from "@/source/model/repositories/admin/ICheckoutEventsRepository";
import { TenantsListScreen } from "@/source/view/screens/admin/TenantsListScreen";
import { TenantDetailScreen } from "@/source/view/screens/admin/TenantDetailScreen";
import { CheckoutEventsScreen } from "@/source/view/screens/admin/CheckoutEventsScreen";

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({ secureFetch: jest.fn() }),
}));

const sampleTenant: AdminTenantEntity = {
  tenantId: "11111111-1111-1111-1111-111111111111",
  ownerName: "Escola Teste",
  ownerEmail: "titular@teste.com",
  planType: "Standard",
  status: "Active",
  startDate: "2026-01-01T00:00:00Z",
  endDate: "2027-01-01T00:00:00Z",
  quotaDocuments: 100,
  usedStudents: 42,
  maxUsers: 1,
  userCount: 1,
  subscriptionCreatedAt: "2026-01-01T00:00:00Z",
  externalPaymentId: "ORD-999",
  concurrencyStamp: "11111111-2222-3333-4444-555555555555",
};

const sampleDetail: AdminTenantDetailEntity = {
  current: sampleTenant,
  history: [],
  users: [],
  professionalConfig: {
    psychologistEnabled: true,
    psychopedagogueEnabled: false,
    socialWorkEnabled: false,
  },
  recentAuditEvents: [],
};

function makeTenantsRepoMock(
  overrides?: Partial<IAdminTenantsRepository>,
): IAdminTenantsRepository {
  return {
    list: jest.fn().mockResolvedValue({
      items: [sampleTenant],
      total: 1,
      page: 1,
      pageSize: 50,
    }),
    getDetail: jest.fn().mockResolvedValue(sampleDetail),
    create: jest.fn(),
    changePlan: jest.fn(),
    changeQuota: jest.fn(),
    suspend: jest.fn(),
    reactivate: jest.fn(),
    cancel: jest.fn(),
    extend: jest.fn(),
    getProfessionalConfig: jest.fn(),
    updateProfessionalConfig: jest.fn(),
    ...overrides,
  };
}

describe("Telas Admin — loading skeletons, quotaExceeded, 409/400 e checkout events (Req 16.6, 16.7, 16.8)", () => {
  test("exibe esqueleto durante carregamento na listagem e detalhe", async () => {
    let resolveList!: (value: any) => void;
    const pendingList = new Promise((res) => {
      resolveList = res;
    });
    const repo = makeTenantsRepoMock({
      list: jest.fn().mockReturnValue(pendingList),
    });

    render(<TenantsListScreen repository={repo} />);
    expect(screen.getByTestId("tenants-table-skeleton")).toBeTruthy();

    resolveList({ items: [sampleTenant], total: 1, page: 1, pageSize: 50 });
    await waitFor(() => {
      expect(screen.getByTestId("tenants-table")).toBeTruthy();
    });
  });

  test("quotaExceeded=true exibe aviso com números e preserva estado anterior sem alterar a tela", async () => {
    const quotaExceededResult: AdminOperationResult = {
      tenant: { ...sampleTenant, quotaDocuments: 20 },
      quotaExceeded: true,
      usedStudents: 42,
      quotaLimit: 20,
      usersExceeded: false,
      userCount: null,
      maxUsersLimit: null,
      subordinatesRetained: false,
      subordinateCount: null,
      firstAccessEmailSent: true,
    };

    const repo = makeTenantsRepoMock({
      changeQuota: jest.fn().mockResolvedValue(quotaExceededResult),
    });

    render(<TenantDetailScreen tenantId={sampleTenant.tenantId} repository={repo} />);

    await waitFor(() => {
      expect(screen.getByText(/42\s*\/\s*100/)).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("open-change-quota-button"));
    fireEvent.change(screen.getByTestId("confirm-action-reason-input"), {
      target: { value: "Tentativa de redução abaixo do uso." },
    });
    fireEvent.click(screen.getByTestId("confirm-action-submit-button"));

    await waitFor(() => {
      const alertText = screen.getByTestId("quota-exceeded-alert").textContent ?? "";
      expect(alertText).toContain("42");
      expect(alertText).toContain("20");
    });

    // Cota exibida no card permanece 42 / 100 (estado local inalterado) e getDetail não sobrescreveu
    expect(screen.getByText(/42\s*\/\s*100/)).toBeTruthy();
    expect(repo.getDetail).toHaveBeenCalledTimes(1);
  });

  test("respostas 409 e 400 preservam estado exibido e mostram mensagem de erro", async () => {
    const repo409 = makeTenantsRepoMock({
      suspend: jest
        .fn()
        .mockRejectedValue(
          new AdminApiError(
            409,
            "IDEMPOTENCY_BODY_MISMATCH",
            "Conflito de corpo na chave de idempotência.",
          ),
        ),
    });

    const { unmount } = render(
      <TenantDetailScreen tenantId={sampleTenant.tenantId} repository={repo409} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("open-suspend-button")).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("open-suspend-button"));
    fireEvent.change(screen.getByTestId("confirm-action-reason-input"), {
      target: { value: "Motivo válido para teste 409." },
    });
    fireEvent.click(screen.getByTestId("confirm-action-submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("tenant-detail-error-alert").textContent).toContain(
        "Ação já em andamento ou concluída com dados diferentes.",
      );
    });
    expect(screen.getByText("Ativa")).toBeTruthy();
    unmount();

    const repo400 = makeTenantsRepoMock({
      suspend: jest
        .fn()
        .mockRejectedValue(
          new AdminApiError(400, "VALIDATION_ERROR", "Motivo inválido no servidor."),
        ),
    });

    render(<TenantDetailScreen tenantId={sampleTenant.tenantId} repository={repo400} />);

    await waitFor(() => {
      expect(screen.getByTestId("open-suspend-button")).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("open-suspend-button"));
    fireEvent.change(screen.getByTestId("confirm-action-reason-input"), {
      target: { value: "Motivo válido para teste 400." },
    });
    fireEvent.click(screen.getByTestId("confirm-action-submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("tenant-detail-error-alert").textContent).toContain(
        "Motivo inválido no servidor.",
      );
    });
    expect(screen.getByText("Ativa")).toBeTruthy();
  }, 15000);

  test("CheckoutEventsScreen só revela payload por ação explícita e reprocessa apenas com motivo", async () => {
    const checkoutRepo: jest.Mocked<ICheckoutEventsRepository> = {
      listEvents: jest.fn().mockResolvedValue({
        page: 1,
        pageSize: 50,
        totalCount: 1,
        items: [
          {
            id: "evt-1",
            gateway: "kiwify",
            externalOrderId: "ORD-999",
            eventType: "order.paid",
            receivedAtUtc: "2026-06-01T10:00:00Z",
            sourceIp: "1.2.3.4",
            result: "Accepted",
            processingStatus: "Failed",
            hangfireJobId: null,
            processedAtUtc: null,
            failureReason: "Timeout",
            diagnostics: [],
          },
        ],
      }),
      getPayload: jest.fn().mockResolvedValue({
        auditEventId: "evt-1",
        gateway: "kiwify",
        externalOrderId: "ORD-999",
        eventType: "order.paid",
        piiRevealed: true,
        payload: '{"email":"oculto@teste.com"}',
      }),
      reprocess: jest.fn().mockResolvedValue({
        auditEventId: "evt-1",
        jobId: "hf-123",
      }),
    };

    render(<CheckoutEventsScreen initialExternalOrderId="ORD-999" repository={checkoutRepo} />);

    await waitFor(() => {
      expect(screen.getByText("ORD-999")).toBeTruthy();
    });

    expect(checkoutRepo.getPayload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Revelar payload" }));
    await waitFor(() => {
      expect(checkoutRepo.getPayload).toHaveBeenCalledWith("evt-1", true);
      expect(screen.getByText('{"email":"oculto@teste.com"}')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Reprocessar" }));
    const confirmBtn = screen.getByTestId(
      "confirm-action-submit-button",
    ) as HTMLButtonElement;
    expect(confirmBtn.disabled).toBe(true);

    fireEvent.change(screen.getByTestId("confirm-action-reason-input"), {
      target: { value: "Reprocessando após correção de webhook." },
    });
    expect(confirmBtn.disabled).toBe(false);
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(checkoutRepo.reprocess).toHaveBeenCalledWith(
        "evt-1",
        "Reprocessando após correção de webhook.",
      );
    });
  }, 15000);

  test("exibe os status da assinatura em pt-BR na tabela de tenants", async () => {
    const items: AdminTenantEntity[] = [
      { ...sampleTenant, tenantId: "t-active", status: "Active" },
      { ...sampleTenant, tenantId: "t-pastdue", status: "PastDue" },
      { ...sampleTenant, tenantId: "t-suspended", status: "Suspended" },
      { ...sampleTenant, tenantId: "t-cancelled", status: "Cancelled" },
    ];
    const repo = makeTenantsRepoMock({
      list: jest.fn().mockResolvedValue({
        items,
        total: items.length,
        page: 1,
        pageSize: 50,
      }),
    });

    render(<TenantsListScreen repository={repo} />);

    const table = await screen.findByTestId("tenants-table");
    const tableQueries = within(table);

    expect(tableQueries.getByText("Ativa")).toBeTruthy();
    expect(tableQueries.getByText("Pagamento pendente")).toBeTruthy();
    expect(tableQueries.getByText("Suspensa")).toBeTruthy();
    expect(tableQueries.getByText("Cancelada")).toBeTruthy();

    expect(tableQueries.queryByText("Active")).toBeNull();
    expect(tableQueries.queryByText("PastDue")).toBeNull();
    expect(tableQueries.queryByText("Suspended")).toBeNull();
    expect(tableQueries.queryByText("Cancelled")).toBeNull();
  });
});
