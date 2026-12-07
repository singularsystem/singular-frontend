"use client";

import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardNav } from "@/components/dashboard-nav";
import { usePathname } from "next/navigation";
import { useState } from "react";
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
];

export function LayoutWithSidebar({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const pathname = usePathname() ?? "";
  const isPublic = PUBLIC_ROUTES.includes(pathname);
  const { isBlocked, isReadOnly, status } = usePlanStatus();

  if (isPublic) return children;

  const isExemptFromBlockScreen =
    pathname === "/perfil" || pathname === "/checkout/retorno";
  const showBlockedScreen = isBlocked && !isExemptFromBlockScreen;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 flex">
        <DashboardNav
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader
            onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
          {isReadOnly && <PlanStatusBanner />}
          <main id="main-content" className="p-4 flex-1">
            {showBlockedScreen ? <PlanBlockedScreen status={status} /> : children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
