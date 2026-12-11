"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_TEXTS } from "@/source/model/entities/admin/ADMIN_TEXTS";
import type { AdminAuditFilters } from "@/source/model/entities/admin/AdminAuditEventEntity";

export interface AuditFiltersBarProps {
  filters: AdminAuditFilters;
  onChange: (patch: Partial<AdminAuditFilters>) => void;
  onClear: () => void;
}

export function AuditFiltersBar({ filters, onChange, onClear }: AuditFiltersBarProps) {
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-6">
      <div className="space-y-1">
        <Label htmlFor="audit-filter-tenant">{ADMIN_TEXTS.audit.filters.tenantId}</Label>
        <Input
          id="audit-filter-tenant"
          value={filters.tenantId ?? ""}
          onChange={(e) => onChange({ tenantId: e.target.value })}
          placeholder="00000000-..."
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-filter-actor">{ADMIN_TEXTS.audit.filters.actorUserId}</Label>
        <Input
          id="audit-filter-actor"
          value={filters.actorUserId ?? ""}
          onChange={(e) => onChange({ actorUserId: e.target.value })}
          placeholder="00000000-..."
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-filter-action">{ADMIN_TEXTS.audit.filters.action}</Label>
        <Input
          id="audit-filter-action"
          value={filters.action ?? ""}
          onChange={(e) => onChange({ action: e.target.value })}
          placeholder="AdminSuspendSubscription"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-filter-from">{ADMIN_TEXTS.audit.filters.fromUtc}</Label>
        <Input
          id="audit-filter-from"
          type="datetime-local"
          value={filters.fromUtc ?? ""}
          onChange={(e) => onChange({ fromUtc: e.target.value })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-filter-to">{ADMIN_TEXTS.audit.filters.toUtc}</Label>
        <Input
          id="audit-filter-to"
          type="datetime-local"
          value={filters.toUtc ?? ""}
          onChange={(e) => onChange({ toUtc: e.target.value })}
        />
      </div>

      <div className="flex items-end">
        <Button type="button" variant="outline" className="w-full" onClick={onClear}>
          {ADMIN_TEXTS.audit.filters.clear}
        </Button>
      </div>
    </div>
  );
}
