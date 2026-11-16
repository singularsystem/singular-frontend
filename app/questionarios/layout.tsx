"use client";

import React from "react";
import { PlanGuard } from "@/source/view/components/plan/PlanGuard";

export default function QuestionariosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PlanGuard feature="questionarios">{children}</PlanGuard>;
}
