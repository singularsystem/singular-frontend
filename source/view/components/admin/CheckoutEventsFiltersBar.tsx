"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CheckoutEventsFilters } from "@/source/model/entities/admin/AdminAuditEventEntity";

export interface CheckoutEventsFiltersBarProps {
  filters: CheckoutEventsFilters;
  onChange: (patch: Partial<CheckoutEventsFilters>) => void;
}

export function CheckoutEventsFiltersBar({
  filters,
  onChange,
}: CheckoutEventsFiltersBarProps) {
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-sm md:grid-cols-5">
      <div className="space-y-1">
        <Label htmlFor="checkout-filter-order">Pedido Externo</Label>
        <Input
          id="checkout-filter-order"
          data-testid="checkout-external-order-input"
          value={filters.externalOrderId ?? ""}
          onChange={(e) => onChange({ externalOrderId: e.target.value })}
          placeholder="ORDER-..."
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="checkout-filter-gateway">Gateway</Label>
        <Select
          value={filters.gateway || "ALL"}
          onValueChange={(value) => onChange({ gateway: value === "ALL" ? "" : value })}
        >
          <SelectTrigger id="checkout-filter-gateway">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="greenn">greenn</SelectItem>
            <SelectItem value="kiwify">kiwify</SelectItem>
            <SelectItem value="hotmart">hotmart</SelectItem>
            <SelectItem value="stripe">stripe</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="checkout-filter-status">Status de Processamento</Label>
        <Select
          value={filters.status || "ALL"}
          onValueChange={(value) => onChange({ status: value === "ALL" ? "" : value })}
        >
          <SelectTrigger id="checkout-filter-status">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Succeeded">Succeeded</SelectItem>
            <SelectItem value="Failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="checkout-filter-from">De (UTC)</Label>
        <Input
          id="checkout-filter-from"
          type="datetime-local"
          value={filters.fromUtc ?? ""}
          onChange={(e) => onChange({ fromUtc: e.target.value })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="checkout-filter-to">Até (UTC)</Label>
        <Input
          id="checkout-filter-to"
          type="datetime-local"
          value={filters.toUtc ?? ""}
          onChange={(e) => onChange({ toUtc: e.target.value })}
        />
      </div>
    </div>
  );
}
