import Link from "next/link";
import { ShieldCheck, Mail, FileText, Cookie, ArrowLeft } from "lucide-react";

export function PrivacyPolicyScreen() {
  return (
    <main className="min-h-screen bg-brand-ice text-slate-800">
      <header className="bg-brand-navy text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-200 hover:text-brand-orange transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para a página inicial
          </Link>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-brand-orange" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Política de Privacidade e Proteção de Dados (LGPD)
              </h1>
              <p className="text-sm text-slate-300">
                Lei nº 13.709/2018 · Última atualização: 29 de dezembro de 2026
              </p>
            </div>
          </div>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            1. Identificação dos Agentes e Encarregado (DPO)
          </h2>
          <p className="text-sm leading-relaxed">
            A <strong>Singular System</strong> (plataforma SaaS de gestão de
            Atendimento Educacional Especializado — AEE) atua em conformidade
            com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº
            13.709/2018).
          </p>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>
              <strong>Papel de Operadora (Art. 5º, VII):</strong> para dados de
              estudantes, responsáveis, PEIs, PAEEs, estudos de caso e laudos
              clínicos inseridos por redes públicas de ensino, escolas, clínicas e
              Profissionais Autônomos (os <em>Controladores</em>).
            </li>
            <li>
              <strong>Papel de Controladora (Art. 5º, VI):</strong> para dados
              cadastrais de assinantes, faturamento/checkout, prevenção a fraudes,
              logs de segurança e atendimento ao suporte.
            </li>
            <li>
              <strong>Encarregado pelo Tratamento de Dados (DPO):</strong> canal
              público para dúvidas, requisições de titulares (Art. 18) e revisão
              humana de decisões automatizadas (Art. 20, §1º):{" "}
              <a
                href="mailto:privacidade@singularsystem.com.br"
                className="text-brand-link underline font-medium"
              >
                privacidade@singularsystem.com.br
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            2. Dados Tratados, Finalidades e Bases Legais
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-brand-navy">
                  <th className="py-2 pr-4 font-semibold">Categoria</th>
                  <th className="py-2 pr-4 font-semibold">Finalidade</th>
                  <th className="py-2 font-semibold">Base Legal (LGPD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-4">Estudantes e menores</td>
                  <td className="py-2.5 pr-4">
                    Elaboração e acompanhamento de PEI, PAEE, Estudo de Caso e
                    avaliações pedagógicas/AEE
                  </td>
                  <td className="py-2.5">
                    Art. 14 (consentimento do responsável), Art. 7º, III
                    (políticas públicas) ou Art. 11, II, f (tutela da saúde)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">Dados sensíveis de saúde</td>
                  <td className="py-2.5 pr-4">
                    Avaliação multiprofissional e relatórios biopsicossociais
                  </td>
                  <td className="py-2.5">
                    Art. 11, II, f (tutela da saúde) ou consentimento específico
                    (Art. 11, I / Art. 14)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">Assinantes e usuários</td>
                  <td className="py-2.5 pr-4">
                    Autenticação (cookie HttpOnly + 2FA), gestão de acessos e
                    assinatura
                  </td>
                  <td className="py-2.5">
                    Art. 7º, V (execução de contrato) e Art. 7º, IX (legítimo
                    interesse em segurança)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">Faturamento e antifraude</td>
                  <td className="py-2.5 pr-4">
                    Provisionamento de planos, notas/estornos e bloqueio de
                    recompras abusivas (com revisão humana Art. 20)
                  </td>
                  <td className="py-2.5">
                    Art. 7º, II (obrigação legal/fiscal), V (contrato) e IX
                    (prevenção à fraude)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">Auditoria e segurança</td>
                  <td className="py-2.5 pr-4">
                    Trilha imutável de acessos clínicos, logins e prevenção a
                    incidentes
                  </td>
                  <td className="py-2.5">
                    Art. 7º, II / Art. 46 (segurança da informação e Marco Civil)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            3. Compartilhamento, Operadores e Transferência Internacional
          </h2>
          <p className="text-sm leading-relaxed">
            Não comercializamos dados pessoais. Os dados podem ser processados
            por operadores estritamente necessários à operação, mediante
            controles de segurança e cláusulas de proteção de dados (Art. 33 e
            Art. 39):
          </p>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>
              <strong>Gateways de pagamento (Kiwify / Greenn):</strong>{" "}
              processamento de checkout, recorrência e estornos.
            </li>
            <li>
              <strong>Assinatura digital (NeckSign):</strong> envio de envelopes
              de documentos oficiais; ao excluir ou anonimizar um documento, o
              envelope externo também é cancelado.
            </li>
            <li>
              <strong>Assistente pedagógico (NeckBook — apenas rede pública):</strong>{" "}
              recebe dados pedagógicos <em>minimizados</em> (sem CPF, endereço
              ou nome completo do responsável).
            </li>
            <li>
              <strong>Armazenamento S3/R2, SMTP TLS e hospedagem:</strong>{" "}
              arquivos criptografados em trânsito (TLS) e em repouso (AES-256),
              priorizando região <code>sa-east-1</code> (Brasil) quando
              aplicável.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            4. Prazos de Retenção e Descarte (Arts. 15 e 16)
          </h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>
              <strong>Logs operacionais e notificações:</strong> 180 dias.
            </li>
            <li>
              <strong>Dados de prevenção a fraudes:</strong> 12 meses (seguidos
              de expurgo ou anonimização).
            </li>
            <li>
              <strong>Trilhas imutáveis de segurança e faturamento:</strong> 5
              anos para cumprimento de obrigação legal, fiscal e defesa regular
              de direitos.
            </li>
            <li>
              <strong>Prontuários de estudantes desativados:</strong> 5 anos ou
              conforme instrução do Controlador, respeitando o direito à
              eliminação/anonimização em cascata.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            5. Direitos dos Titulares e Revisão Automatizada (Arts. 18 e 20)
          </h2>
          <p className="text-sm leading-relaxed">
            Você pode solicitar confirmação de tratamento, acesso, correção,
            portabilidade (JSON/ZIP), anonimização, bloqueio, eliminação em
            cascata (banco, anexos S3, QR Codes e envelopes externos) e
            revogação de consentimento pelo painel do sistema (quando titular ou
            operador autorizado) ou diretamente pelo canal do DPO.
          </p>
          <p className="text-sm leading-relaxed">
            <strong>Decisões automatizadas (Art. 20, §1º):</strong> caso uma
            compra seja retida preventivamente pela política antifraude, o
            titular recebe aviso com o identificador do pedido e pode solicitar
            revisão humana por meio de{" "}
            <a
              href="mailto:privacidade@singularsystem.com.br"
              className="text-brand-link underline font-medium"
            >
              privacidade@singularsystem.com.br
            </a>
            .
          </p>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center gap-4">
          <Link
            href="/cookies"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-link hover:underline"
          >
            <Cookie className="h-4 w-4" />
            Política de Cookies
          </Link>
          <Link
            href="/termo"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-link hover:underline"
          >
            <FileText className="h-4 w-4" />
            Termos de Uso
          </Link>
          <a
            href="mailto:privacidade@singularsystem.com.br"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-navy hover:text-brand-orange"
          >
            <Mail className="h-4 w-4" />
            Falar com o DPO
          </a>
        </section>
      </article>
    </main>
  );
}
