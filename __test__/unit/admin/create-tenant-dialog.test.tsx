import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CreateTenantDialog } from "@/source/view/components/admin/CreateTenantDialog";

describe("CreateTenantDialog — defaults, validação inline e submissão", () => {
  test("abre com padrões do plano Standard, badges e datas preenchidas", () => {
    render(
      <CreateTenantDialog
        open={true}
        isSubmitting={false}
        serverError={null}
        invalidFields={[]}
        onSubmit={jest.fn().mockResolvedValue(true)}
        onClose={jest.fn()}
      />,
    );

    const quotaInput = screen.getByLabelText("Cota de alunos") as HTMLInputElement;
    const maxUsersInput = screen.getByLabelText("Limite de usuários") as HTMLInputElement;
    const startInput = screen.getByTestId("create-tenant-start") as HTMLInputElement;
    const endInput = screen.getByTestId("create-tenant-end") as HTMLInputElement;

    expect(quotaInput.value).toBe("5");
    expect(maxUsersInput.value).toBe("0");
    expect(screen.getByText("Ilimitado")).toBeTruthy();
    expect(screen.getByText("Padrão: 5 alunos · sem subordinados")).toBeTruthy();
    expect(startInput.value.length).toBeGreaterThan(0);
    expect(endInput.value.length).toBeGreaterThan(0);
    expect(new Date(endInput.value).getTime()).toBeGreaterThan(
      new Date(startInput.value).getTime(),
    );
  });

  test("valida motivo (< 10 e > 500 caracteres) com feedback inline e habilita entre 10 e 500", () => {
    render(
      <CreateTenantDialog
        open={true}
        isSubmitting={false}
        serverError={null}
        invalidFields={[]}
        onSubmit={jest.fn().mockResolvedValue(true)}
        onClose={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("create-tenant-email"), {
      target: { value: "titular@escola.com.br" },
    });
    fireEvent.change(screen.getByTestId("create-tenant-name"), {
      target: { value: "Maria da Silva" },
    });

    const reasonInput = screen.getByTestId("create-tenant-reason");
    const submitBtn = screen.getByTestId("create-tenant-submit") as HTMLButtonElement;

    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(reasonInput, { target: { value: "123456789" } });
    expect(screen.getByText("Informe pelo menos 10 caracteres.")).toBeTruthy();
    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(reasonInput, { target: { value: "a".repeat(501) } });
    expect(screen.getByText("Máximo de 500 caracteres.")).toBeTruthy();
    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(reasonInput, { target: { value: "Motivo válido para teste." } });
    expect(submitBtn.disabled).toBe(false);
  });

  test("exibe erro inline e desabilita envio quando data de término <= data de início", () => {
    render(
      <CreateTenantDialog
        open={true}
        isSubmitting={false}
        serverError={null}
        invalidFields={[]}
        onSubmit={jest.fn().mockResolvedValue(true)}
        onClose={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("create-tenant-email"), {
      target: { value: "titular@escola.com.br" },
    });
    fireEvent.change(screen.getByTestId("create-tenant-name"), {
      target: { value: "Maria da Silva" },
    });
    fireEvent.change(screen.getByTestId("create-tenant-reason"), {
      target: { value: "Motivo válido para teste de vigência." },
    });

    const startInput = screen.getByTestId("create-tenant-start");
    const endInput = screen.getByTestId("create-tenant-end");
    const submitBtn = screen.getByTestId("create-tenant-submit") as HTMLButtonElement;

    fireEvent.change(startInput, { target: { value: "2026-12-28T10:00" } });
    fireEvent.change(endInput, { target: { value: "2026-12-28T10:00" } });

    expect(screen.getByTestId("create-tenant-date-error").textContent).toContain(
      "A data de término deve ser posterior à data de início.",
    );
    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(endInput, { target: { value: "2027-01-27T10:00" } });
    expect(screen.queryByTestId("create-tenant-date-error")).toBeNull();
    expect(submitBtn.disabled).toBe(false);
  });

  test("envia payload normalizado e fecha o modal quando onSubmit retorna true", async () => {
    const onSubmit = jest.fn().mockResolvedValue(true);
    const onClose = jest.fn();

    render(
      <CreateTenantDialog
        open={true}
        isSubmitting={false}
        serverError={null}
        invalidFields={[]}
        onSubmit={onSubmit}
        onClose={onClose}
      />,
    );

    fireEvent.change(screen.getByTestId("create-tenant-email"), {
      target: { value: "  titular@escola.com.br  " },
    });
    fireEvent.change(screen.getByTestId("create-tenant-name"), {
      target: { value: "  Maria da Silva  " },
    });
    fireEvent.change(screen.getByTestId("create-tenant-start"), {
      target: { value: "2026-12-28T10:00" },
    });
    fireEvent.change(screen.getByTestId("create-tenant-end"), {
      target: { value: "2027-01-27T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Cota de alunos"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByTestId("create-tenant-reason"), {
      target: { value: "  Criação manual por acordo comercial.  " },
    });

    fireEvent.click(screen.getByTestId("create-tenant-submit"));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: "titular@escola.com.br",
        buyerName: "Maria da Silva",
        planType: "Standard",
        startDate: new Date("2026-12-28T10:00").toISOString(),
        endDate: new Date("2027-01-27T10:00").toISOString(),
        quotaDocuments: null,
        maxUsers: 0,
        reason: "Criação manual por acordo comercial.",
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  test("exibe serverError e destaca invalidFields", () => {
    render(
      <CreateTenantDialog
        open={true}
        isSubmitting={false}
        serverError="Dados inválidos enviados ao servidor."
        invalidFields={["email", "buyerName"]}
        onSubmit={jest.fn().mockResolvedValue(false)}
        onClose={jest.fn()}
      />,
    );

    const alert = screen.getByTestId("create-tenant-error");
    expect(alert.getAttribute("role")).toBe("alert");
    expect(alert.textContent).toContain("Dados inválidos enviados ao servidor.");
    expect(alert.textContent).toContain("Campos inválidos: email, buyerName");
    expect(screen.getByTestId("create-tenant-email").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByTestId("create-tenant-name").getAttribute("aria-invalid")).toBe("true");
  });
});
