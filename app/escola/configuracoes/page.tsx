import { PlanGuard } from "@/source/view/components/plan/PlanGuard";
import { ConfiguracoesEscolaScreen } from "@/source/view/screens/gestao-escola/ConfiguracoesEscolaScreen";

export const metadata = {
  title: "Configurações da Escola | Singular",
  description: "Configuração de categorias de profissionais habilitados para a escola",
};

export default function ConfiguracoesEscolaPage() {
  return (
    <PlanGuard feature="configuracoesEscola" redirectTo="/dashboard">
      <ConfiguracoesEscolaScreen />
    </PlanGuard>
  );
}
