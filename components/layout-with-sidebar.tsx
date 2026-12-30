"use client";

import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardNav } from "@/components/dashboard-nav";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthGuard } from "./protected-route";
import { usePlanStatus } from "@/source/view-model/plan";
import { PlanStatusBanner } from "@/source/view/components/plan/PlanStatusBanner";
import { PlanBlockedScreen } from "@/source/view/components/plan/PlanBlockedScreen";

const PUBLIC_ROUTES = [
  "/login",
  "/cadastro",
  "/",
  "/primeiro-acesso",
  "/recuperar-senha",
  "/recuperar-senha/redefinir",
  "/termo",
  "/privacidade",
  "/cookies",
];

export function LayoutWithSidebar({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const isPublic = PUBLIC_ROUTES.includes(pathname);
  const { isBlocked, isReadOnly, status } = usePlanStatus();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  if (isPublic) return children;

  const isExemptFromBlockScreen =
    pathname === "/perfil" || pathname === "/checkout/retorno";
  const showBlockedScreen = isBlocked && !isExemptFromBlockScreen;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 flex">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:rounded-md focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Pular para o conteúdo principal
        </a>
        <DashboardNav
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <DashboardHeader
            onMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
          />
          {isReadOnly && <PlanStatusBanner />}
          <main id="main-content" className="p-2 sm:p-4 pb-24 sm:pb-16 flex-1 min-w-0">
            {showBlockedScreen ? <PlanBlockedScreen status={status} /> : children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
