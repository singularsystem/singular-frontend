"use client";

import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { AdminTenantFilters } from "@/source/model/entities/admin/AdminTenantEntity";
import type { PlanType } from "@/source/model/entities/plan/PlanType";
import type { SubscriptionStatus } from "@/source/model/entities/plan/SubscriptionStatus";

export interface TenantFiltersBarProps {
  filters: AdminTenantFilters;
  onChange: (patch: Partial<AdminTenantFilters>) => void;
}

export function TenantFiltersBar({ filters, onChange }: TenantFiltersBarProps) {
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-4">
      <div className="relative md:col-span-2">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          data-testid="tenants-search-input"
          value={filters.search ?? ""}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder={ADMIN_TEXTS.tenantsList.searchPlaceholder}
          aria-label={ADMIN_TEXTS.tenantsList.searchPlaceholder}
          className="pl-9"
        />
      </div>

      <Select
        value={filters.plan || "ALL"}
        onValueChange={(value) =>
          onChange({ plan: value === "ALL" ? "" : (value as PlanType) })
        }
      >
        <SelectTrigger data-testid="tenants-plan-filter" aria-label={ADMIN_TEXTS.tenantsList.planFilterLabel}>
          <SelectValue placeholder={ADMIN_TEXTS.tenantsList.allPlans} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{ADMIN_TEXTS.tenantsList.allPlans}</SelectItem>
          <SelectItem value="Standard">Standard</SelectItem>
          <SelectItem value="Golden">Golden</SelectItem>
          <SelectItem value="Empresa">Empresa</SelectItem>
          <SelectItem value="Publico">Publico</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.status || "ALL"}
        onValueChange={(value) =>
          onChange({ status: value === "ALL" ? "" : (value as SubscriptionStatus) })
        }
      >
        <SelectTrigger data-testid="tenants-status-filter" aria-label={ADMIN_TEXTS.tenantsList.statusFilterLabel}>
          <SelectValue placeholder={ADMIN_TEXTS.tenantsList.allStatuses} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{ADMIN_TEXTS.tenantsList.allStatuses}</SelectItem>
          <SelectItem value="Active">{ADMIN_TEXTS.subscriptionStatus.Active}</SelectItem>
          <SelectItem value="PastDue">{ADMIN_TEXTS.subscriptionStatus.PastDue}</SelectItem>
          <SelectItem value="Suspended">{ADMIN_TEXTS.subscriptionStatus.Suspended}</SelectItem>
          <SelectItem value="Cancelled">{ADMIN_TEXTS.subscriptionStatus.Cancelled}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
