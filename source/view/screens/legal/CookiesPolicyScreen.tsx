import Link from "next/link";
import { Cookie, ShieldCheck, FileText, ArrowLeft } from "lucide-react";

export function CookiesPolicyScreen() {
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
            <Cookie className="h-8 w-8 text-brand-orange" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Política de Cookies e Armazenamento Local
              </h1>
              <p className="text-sm text-slate-300">
                Transparência técnica · Última atualização: 29 de dezembro de 2026
              </p>
            </div>
          </div>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            1. Não utilizamos cookies de publicidade ou rastreamento
          </h2>
          <p className="text-sm leading-relaxed">
            A <strong>Singular System</strong> não carrega pixels de
            publicidade, Google Analytics, Tag Manager ou trackers de terceiros.
            Utilizamos apenas mecanismos estritamente necessários à segurança,
            autenticação e experiência de navegação.
          </p>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            2. Cookies utilizados
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-brand-navy">
                  <th className="py-2 pr-4 font-semibold">Nome</th>
                  <th className="py-2 pr-4 font-semibold">Tipo / Flags</th>
                  <th className="py-2 pr-4 font-semibold">Finalidade</th>
                  <th className="py-2 font-semibold">Duração</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs">
                    singular_auth
                  </td>
                  <td className="py-2.5 pr-4">
                    Estritamente necessário · <code>HttpOnly</code>,{" "}
                    <code>Secure</code>, <code>SameSite=Lax</code>
                  </td>
                  <td className="py-2.5 pr-4">
                    Mantém a sessão autenticada do usuário sem expor o token JWT
                    a scripts do navegador.
                  </td>
                  <td className="py-2.5">Expiração da sessão / logout</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs">
                    sidebar:state
                  </td>
                  <td className="py-2.5 pr-4">
                    Funcional · <code>SameSite=Lax</code>, <code>Secure</code>{" "}
                    (em HTTPS)
                  </td>
                  <td className="py-2.5 pr-4">
                    Memoriza se o menu lateral está recolhido ou expandido.
                  </td>
                  <td className="py-2.5">7 dias</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-semibold text-brand-navy">
            3. Uso de localStorage e sessionStorage
          </h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>
              <strong>Tokens de autenticação:</strong> não são armazenados em{" "}
              <code>localStorage</code>.
            </li>
            <li>
              <strong>Preferências visuais/acessibilidade:</strong> apenas
              preferências não pessoais de interface (ex.: alto contraste).
            </li>
            <li>
              <strong><code>sessionStorage</code>:</strong> usado
              temporariamente para fluxo de navegação/login e{" "}
              <strong>totalmente limpo</strong> no logout.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center gap-4">
          <Link
            href="/privacidade"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-link hover:underline"
          >
            <ShieldCheck className="h-4 w-4" />
            Política de Privacidade e DPO
          </Link>
          <Link
            href="/termo"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-link hover:underline"
          >
            <FileText className="h-4 w-4" />
            Termos de Uso
          </Link>
        </section>
      </article>
    </main>
  );
}
