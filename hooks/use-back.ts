"use client";

import { useLastRoute } from "@/contexts/navigation-context";
import { validateNextSafe } from "@/source/view-model/login/validateNextSafe";
import { useRouter } from "next/navigation";

export function useBack(fallback = "/") {
  const router = useRouter();
  const lastRoute = useLastRoute();

  return () => {
    const sp = new URLSearchParams(window.location.search);
    const safeReturnTo = validateNextSafe(sp.get("returnTo"));
    if (safeReturnTo) return router.push(safeReturnTo);

    const safeLastRoute = validateNextSafe(lastRoute);
    if (safeLastRoute) return router.push(safeLastRoute);

    const safeFallback = validateNextSafe(fallback) ?? "/";
    return router.push(safeFallback);
  };
}
