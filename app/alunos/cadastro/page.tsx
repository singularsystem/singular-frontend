"use client";

import { PlanGuard } from "@/source/view/components/plan/PlanGuard";
import { AlunoFormScreen } from "@/source/view/screens/alunos/AlunoFormScreen";

export default function CadastroStudentPage() {
  return (
    <PlanGuard feature="alunosEscrita" scope="privatePlans" redirectTo="/alunos">
      <AlunoFormScreen />
    </PlanGuard>
  );
}
