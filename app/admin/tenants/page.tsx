"use client";

import React from "react";
import { AdminRouteGuard } from "@/source/view/components/admin/AdminRouteGuard";
import { TenantsListScreen } from "@/source/view/screens/admin/TenantsListScreen";

export default function AdminTenantsPage() {
  return (
    <AdminRouteGuard>
      <TenantsListScreen />
    </AdminRouteGuard>
  );
}
