"use client";

import React, { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { isNeckbookEnabled } from "@/source/infrastructure/common/config/features";
import { EdicaoRascunhoScreen } from "@/source/view/screens/neckbook/EdicaoRascunhoScreen";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RascunhoPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();

  useEffect(() => {
    if (!isNeckbookEnabled) {
      router.replace("/dashboard");
    }
  }, [router]);

  if (!isNeckbookEnabled) {
    return null;
  }

  return <EdicaoRascunhoScreen bookId={resolvedParams.id} />;
}
