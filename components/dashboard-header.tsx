"use client";

import { useAuth } from "@/contexts/auth-context";
import { useNotifications } from "@/contexts/notification-context";
import { toast } from "@/hooks/use-toast";
import { roleLabels } from "@/lib/constants";
import { Bell, ChevronDown, HelpCircle, LogOut, Menu, Settings, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface DashboardHeaderProps {
  onMenuToggle: () => void;
}

export function DashboardHeader({ onMenuToggle }: DashboardHeaderProps) {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();
  const { user, logout } = useAuth();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const unreadNotifications = notifications.filter((n) => !n.read);

  useEffect(() => {
    if (!isNotifMenuOpen && !isUserMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (isNotifMenuOpen && notifRef.current && !notifRef.current.contains(target)) {
        setIsNotifMenuOpen(false);
      }
      if (isUserMenuOpen && userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsNotifMenuOpen(false);
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNotifMenuOpen, isUserMenuOpen]);

  const toggleUserMenu = () => {
    setIsUserMenuOpen((prev) => !prev);
    setIsNotifMenuOpen(false);
  };

  const toggleNotifMenu = () => {
    setIsNotifMenuOpen((prev) => !prev);
    setIsUserMenuOpen(false);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
    setIsNotifMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      setIsUserMenuOpen(false);
      await logout();

      toast({
        title: "Sessão encerrada com sucesso",
      });
      router.push("/login");
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro inesperado",
        description: "Não foi possível encerrar a sessão.",
      });
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-3 sm:px-6 py-3 sm:py-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5 text-brand-navy" />
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          {/* Botão Central de Ajuda / FAQ */}
          <Link
            href="/ajuda"
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200 text-brand-navy flex items-center justify-center"
            title="Central de Ajuda / FAQ"
            aria-label="Central de Ajuda"
          >
            <HelpCircle className="w-5 h-5 text-brand-navy" />
          </Link>

          {/* Botão do sino */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={toggleNotifMenu}
              className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200"
              aria-label="Notificações"
              aria-expanded={isNotifMenuOpen}
              aria-haspopup="true"
            >
              <Bell className="w-5 h-5 text-brand-navy" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-gradient-to-r from-brand-navy-light to-brand-orange rounded-full flex items-center justify-center text-white text-[11px] font-bold leading-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown de notificações */}
            {isNotifMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/20 sm:hidden"
                  onClick={() => setIsNotifMenuOpen(false)}
                  aria-hidden="true"
                />
                <div
                  role="dialog"
                  aria-label="Notificações"
                  className="fixed inset-x-3 top-[4.25rem] z-50 max-h-[70vh] flex flex-col overflow-hidden bg-white rounded-xl shadow-xl border border-gray-200 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 md:w-96 sm:max-h-96 sm:shadow-lg sm:border-gray-100"
                >
                  <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-2 shrink-0 bg-white">
                    <h3 className="font-semibold text-brand-navy">Notificações</h3>
                    {unreadNotifications.length > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        className="text-xs text-brand-link hover:underline shrink-0 whitespace-nowrap"
                        aria-label="Marcar todas como lidas"
                      >
                        Marcar todas como lidas
                      </button>
                    )}
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {unreadNotifications.length === 0 && (
                      <p className="p-6 text-center text-gray-500 text-sm">
                        Nenhuma notificação
                      </p>
                    )}
                    <ul>
                      {unreadNotifications.map((notif) => (
                        <li
                          key={notif.id}
                          className={`px-4 py-3 border-b border-gray-100 cursor-pointer ${
                            notif.read ? "bg-gray-50" : "bg-white"
                          } hover:bg-gray-100`}
                          onClick={() => markAsRead(notif.id)}
                          title="Clique para marcar como lida"
                        >
                          <p className="font-medium text-sm text-gray-800 break-words leading-snug">
                            {notif.title}
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm text-gray-600 line-clamp-2 break-words">
                            {notif.message}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Menu do usuário */}
          <div className="relative user-dropdown" ref={userMenuRef}>
            <button
              type="button"
              onClick={toggleUserMenu}
              aria-label="Menu do usuário"
              aria-expanded={isUserMenuOpen}
              aria-haspopup="true"
              className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
            >
              <div className="w-8 h-8 bg-gradient-to-r from-brand-navy-light to-brand-orange rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>

              {user && (
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-brand-navy">
                    {user.userName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user?.roles?.[0] ? roleLabels[user.roles[0]] : "N/A"}
                  </p>
                </div>
              )}

              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                  isUserMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isUserMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/20 sm:hidden"
                  onClick={() => setIsUserMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="fixed right-3 top-[4.25rem] z-50 w-[min(18rem,calc(100vw-1.5rem))] sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-auto sm:min-w-[14rem] sm:max-w-sm bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 px-4">
                <div className="py-3 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-brand-navy-light to-brand-orange rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="max-w-[calc(100%-3rem)] break-words">
                      <p className="text-sm font-medium text-brand-navy">
                        {user?.userName}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                  </div>
                </div>

                <div className="py-2">
                  <Link
                    href="/perfil"
                    onClick={toggleUserMenu}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-brand-navy hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <Settings className="w-4 h-4 text-gray-400 group-hover:text-brand-link" />
                    <span className="group-hover:text-brand-link">
                      Meu Perfil
                    </span>
                  </Link>

                  <Link
                    href="/ajuda"
                    onClick={toggleUserMenu}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-brand-navy hover:bg-gray-50 transition-colors duration-200 group"
                  >
                    <HelpCircle className="w-4 h-4 text-gray-400 group-hover:text-brand-link" />
                    <span className="group-hover:text-brand-link">
                      Central de Ajuda
                    </span>
                  </Link>

                  <div className="border-t border-gray-100 my-2"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 group"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sair</span>
                  </button>
                </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
