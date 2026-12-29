import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

const mockMarkAsRead = jest.fn();
const mockMarkAllAsRead = jest.fn();
const mockLogout = jest.fn();
const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@/hooks/use-toast", () => ({
  toast: jest.fn(),
}));

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: {
      userName: "Maria Silva",
      email: "maria@escola.com.br",
      roles: ["Admin"],
    },
    logout: mockLogout,
  }),
}));

jest.mock("@/contexts/notification-context", () => ({
  useNotifications: () => ({
    notifications: [
      {
        id: "n-1",
        title: "Novo aluno criado!",
        message: "Um novo aluno foi cadastrado no sistema.",
        read: false,
      },
      {
        id: "n-2",
        title: "Questionário Neuropsicopedagógico criado!",
        message: "Novo questionário disponível para revisão.",
        read: false,
      },
    ],
    unreadCount: 2,
    markAsRead: mockMarkAsRead,
    markAllAsRead: mockMarkAllAsRead,
  }),
}));

import { DashboardHeader } from "@/components/dashboard-header";

describe("DashboardHeader — responsividade e comportamento dos menus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("abre o dialog de notificações com classes fixed/inset-x-3 e exibe não lidas", () => {
    render(<DashboardHeader onMenuToggle={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Notificações" }));

    const dialog = screen.getByRole("dialog", { name: "Notificações" });
    expect(dialog.className).toContain("fixed");
    expect(dialog.className).toContain("inset-x-3");
    expect(screen.getByText("Novo aluno criado!")).toBeTruthy();
    expect(screen.getByText("Questionário Neuropsicopedagógico criado!")).toBeTruthy();
  });

  test("fecha o painel de notificações ao pressionar Escape", () => {
    render(<DashboardHeader onMenuToggle={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Notificações" }));
    expect(screen.getByRole("dialog", { name: "Notificações" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Notificações" })).toBeNull();
  });

  test("abrir o menu do usuário fecha o painel de notificações", () => {
    render(<DashboardHeader onMenuToggle={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Notificações" }));
    expect(screen.getByRole("dialog", { name: "Notificações" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Menu do usuário" }));
    expect(screen.queryByRole("dialog", { name: "Notificações" })).toBeNull();
    expect(screen.getByText("Meu Perfil")).toBeTruthy();
  });

  test("clicar em 'Marcar todas como lidas' chama markAllAsRead e fecha o painel", () => {
    render(<DashboardHeader onMenuToggle={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Notificações" }));
    fireEvent.click(screen.getByRole("button", { name: "Marcar todas como lidas" }));

    expect(mockMarkAllAsRead).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog", { name: "Notificações" })).toBeNull();
  });
});
