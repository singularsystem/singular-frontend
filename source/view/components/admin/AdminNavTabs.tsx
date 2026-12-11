"use client";

import React from "react";
import Link from "next/link";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";

export interface AdminNavTabsProps {
  active: "tenants" | "audit" | "checkout";
}

export function AdminNavTabs({ active }: AdminNavTabsProps) {
  const linkClass = (isActive: boolean) =>
    isActive
      ? "rounded-md bg-brand-navy px-3 py-2 text-sm font-medium text-white"
      : "rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-brand-navy hover:bg-brand-ice";

  return (
    <nav aria-label="Navegação do painel administrativo" className="flex flex-wrap gap-2">
      <Link href="/admin/tenants" className={linkClass(active === "tenants")}>
        {ADMIN_TEXTS.navigation.tenantsTab}
      </Link>
      <Link href="/admin/auditoria" className={linkClass(active === "audit")}>
        {ADMIN_TEXTS.navigation.auditTab}
      </Link>
      <Link href="/admin/checkout" className={linkClass(active === "checkout")}>
        {ADMIN_TEXTS.navigation.checkoutTab}
      </Link>
    </nav>
  );
}
