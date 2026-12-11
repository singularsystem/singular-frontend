"use client";

import React from "react";
import { AdminRouteGuard } from "@/source/view/components/admin/AdminRouteGuard";
import { AuditScreen } from "@/source/view/screens/admin/AuditScreen";

export default function AdminAuditPage() {
  return (
    <AdminRouteGuard>
      <AuditScreen />
    </AdminRouteGuard>
  );
}
