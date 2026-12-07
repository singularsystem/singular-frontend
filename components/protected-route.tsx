"use client";

import { useAuth } from "@/contexts/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, token, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated) {
      if (pathname === "/checkout/retorno") {
        router.push("/login?next=%2Fcheckout%2Fretorno");
      } else {
        router.push("/login");
      }
    }
  }, [mounted, isAuthenticated, isLoading, pathname, router]);

  useEffect(() => {
    if (!token || isLoading) return;

    const customFetch = async (
      ...args: Parameters<typeof fetch>
    ): Promise<Response> => {
      const response = await fetch(...args);
      if (response.status === 401) {
        await logout();
        router.push("/login");
        throw new Error("Unauthorized");
      }
      return response;
    };

    (window as any).secureFetch = customFetch;

    return () => {
      delete (window as any).secureFetch;
    };
  }, [token, logout, router, isLoading]);

  if (!mounted || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
