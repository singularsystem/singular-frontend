"use client";

import { PlanGuard } from "@/source/view/components/plan/PlanGuard";
import { AlunoEditScreen } from "@/source/view/screens/alunos/AlunoEditScreen";
import { use } from "react";

export default function EditarStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <PlanGuard feature="alunosEscrita" scope="privatePlans" redirectTo="/alunos">
      <AlunoEditScreen id={id} />
    </PlanGuard>
  );
}
