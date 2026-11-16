import { PlanGuard } from "@/source/view/components/plan/PlanGuard";
import { UsuariosEscolaScreen } from "@/source/view/screens/gestao-escola/UsuariosEscolaScreen";

export const metadata = {
  title: "Usuários da Escola | Singular",
  description: "Gerenciamento de usuários e profissionais da escola",
};

export default function UsuariosEscolaPage() {
  return (
    <PlanGuard feature="usuariosEscola" redirectTo="/dashboard">
      <UsuariosEscolaScreen />
    </PlanGuard>
  );
}
