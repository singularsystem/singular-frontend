"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isNeckbookEnabled } from "@/source/infrastructure/common/config/features";
import { GeracaoLivroScreen } from "@/source/view/screens/neckbook/GeracaoLivroScreen";

export default function GerarLivroPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isNeckbookEnabled) {
      router.replace("/dashboard");
    }
  }, [router]);

  if (!isNeckbookEnabled) {
    return null;
  }

  return <GeracaoLivroScreen />;
}
