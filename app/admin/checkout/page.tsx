"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminRouteGuard } from "@/source/view/components/admin/AdminRouteGuard";
import { CheckoutEventsScreen } from "@/source/view/screens/admin/CheckoutEventsScreen";

function CheckoutEventsContent() {
  const searchParams = useSearchParams();
  const initialExternalOrderId = searchParams?.get("externalOrderId") ?? undefined;
  return <CheckoutEventsScreen initialExternalOrderId={initialExternalOrderId} />;
}

export default function AdminCheckoutEventsPage() {
  return (
    <AdminRouteGuard>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-4 p-6">
            <Skeleton className="h-8 w-80" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <CheckoutEventsContent />
      </Suspense>
    </AdminRouteGuard>
  );
}
