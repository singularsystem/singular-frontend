"use client";

import React from "react";
import { useParams } from "next/navigation";
import { AdminRouteGuard } from "@/source/view/components/admin/AdminRouteGuard";
import { TenantDetailScreen } from "@/source/view/screens/admin/TenantDetailScreen";

export default function AdminTenantDetailPage() {
  const params = useParams<{ tenantId: string }>();
  const tenantId = typeof params?.tenantId === "string" ? params.tenantId : "";

  return (
    <AdminRouteGuard>
      <TenantDetailScreen tenantId={tenantId} />
    </AdminRouteGuard>
  );
}
