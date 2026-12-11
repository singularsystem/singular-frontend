import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ConfirmActionDialog } from "@/source/view/components/admin/ConfirmActionDialog";

describe("ConfirmActionDialog — validação de motivo e nova vigência (Req 16.5, 16.6)", () => {
  test("desabilita confirmação com Motivo de 9 e 501 caracteres e habilita entre 10 e 500", async () => {
    const onConfirm = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    render(
      <ConfirmActionDialog
        open={true}
        title="Suspender assinatura"
        targetTenant="cliente@escola.com"
        effectDescription="Bloquear acessos do tenant."
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );

    const reasonInput = screen.getByTestId("confirm-action-reason-input");
    const submitBtn = screen.getByTestId(
      "confirm-action-submit-button",
    ) as HTMLButtonElement;

    expect(submitBtn.disabled).toBe(true);

    // 9 caracteres -> desabilitado
    fireEvent.change(reasonInput, { target: { value: "123456789" } });
    expect(submitBtn.disabled).toBe(true);

    // 501 caracteres -> desabilitado
    fireEvent.change(reasonInput, { target: { value: "a".repeat(501) } });
    expect(submitBtn.disabled).toBe(true);

    // 10 caracteres -> habilitado
    fireEvent.change(reasonInput, { target: { value: "a".repeat(10) } });
    expect(submitBtn.disabled).toBe(false);

    // 500 caracteres -> habilitado
    fireEvent.change(reasonInput, { target: { value: "b".repeat(500) } });
    expect(submitBtn.disabled).toBe(false);

    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith("b".repeat(500), null);
    });
  });

  test("exibe campo opcional de nova data de término quando showOptionalEndDate=true", async () => {
    const onConfirm = jest.fn().mockResolvedValue(undefined);

    render(
      <ConfirmActionDialog
        open={true}
        title="Reativar assinatura"
        targetTenant="cliente@escola.com"
        effectDescription="Reativar tenant."
        showOptionalEndDate={true}
        onConfirm={onConfirm}
        onClose={jest.fn()}
      />,
    );

    const endDateInput = screen.getByTestId("confirm-new-end-date-input");
    const reasonInput = screen.getByTestId("confirm-action-reason-input");
    const submitBtn = screen.getByTestId("confirm-action-submit-button");

    fireEvent.change(endDateInput, { target: { value: "2027-06-15T12:00" } });
    fireEvent.change(reasonInput, { target: { value: "Reativação após quitação." } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(
        "Reativação após quitação.",
        expect.stringMatching(/^2027-06-15T/),
      );
    });
  });
});
