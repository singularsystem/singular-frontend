"use client";

import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardNav } from "@/components/dashboard-nav";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AuthGuard } from "./protected-route";
import { usePlanStatus } from "@/source/view-model/plan";
import { PlanStatusBanner } from "@/source/view/components/plan/PlanStatusBanner";
import { PlanBlockedScreen } from "@/source/view/components/plan/PlanBlockedScreen";

export function LayoutWithSidebar({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const pathname = usePathname() ?? "";
  const isPublic = ["/login", "/cadastro", "/"].includes(pathname);
  const isFirstAccess = pathname === "/primeiro-acesso";
  const { isBlocked, isReadOnly, status } = usePlanStatus();

  if (isPublic) return children;
  if (isFirstAccess) return <AuthGuard>{children}</AuthGuard>;

  const isPerfil = pathname === "/perfil";
  const showBlockedScreen = isBlocked && !isPerfil;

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
