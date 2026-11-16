"use client";

import React from "react";
import { PlanGuard } from "@/source/view/components/plan/PlanGuard";

export default function AcompanhamentoBiopsicossocialLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PlanGuard feature="acompanhamentoBiopsicossocial">{children}</PlanGuard>
  );
}
