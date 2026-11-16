"use client";

import React from "react";
import { PlanGuard } from "@/source/view/components/plan/PlanGuard";

export default function RelatoriosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PlanGuard feature="relatorios">{children}</PlanGuard>;
}
