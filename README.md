# Singular System — Frontend

Aplicação web em Next.js (App Router) da plataforma **Singular System** para gestão especializada em Atendimento Educacional Especializado (AEE).

## Variáveis de ambiente

> **Atenção (Build Docker / EasyPanel):** todas as variáveis com prefixo `NEXT_PUBLIC_*` são **fixadas no momento do build** (`next build`, estágio `builder` do `Dockerfile`). Alterar qualquer valor em produção exige um **novo build** da imagem para que a mudança entre em vigor no navegador.

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Sim | URL base da API do backend (ex.: `https://api.singularsystem.com.br`). |
| `NEXT_PUBLIC_CHECKOUT_URL_STANDARD` | Recomendada | URL `https://` do checkout Kiwify do plano **Standard – ciclo Mensal**. Também usada por UpgradeModal, tela de bloqueio e "Regularizar pagamento". |
| `NEXT_PUBLIC_CHECKOUT_URL_STANDARD_TRIMESTRAL` | Recomendada | URL `https://` do checkout Kiwify do plano **Standard – ciclo Trimestral** (aba Trimestral da landing). Sem fallback: se ausente/inválida, a landing mostra "Compra indisponível no momento". |
| `NEXT_PUBLIC_CHECKOUT_URL_STANDARD_ANUAL` | Recomendada | URL `https://` do checkout Kiwify do plano **Standard – ciclo Anual** (aba Anual, padrão da landing). Sem fallback. |
| `NEXT_PUBLIC_CHECKOUT_URL_GOLDEN` | Recomendada | URL `https://` do checkout Kiwify do plano **Golden – ciclo Mensal**. Também usada por UpgradeModal e "Regularizar pagamento". |
| `NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_TRIMESTRAL` | Recomendada | URL `https://` do checkout Kiwify do plano **Golden – ciclo Trimestral**. Sem fallback. |
| `NEXT_PUBLIC_CHECKOUT_URL_GOLDEN_ANUAL` | Recomendada | URL `https://` do checkout Kiwify do plano **Golden – ciclo Anual**. Sem fallback. |
| `NEXT_PUBLIC_CHECKOUT_URL_EMPRESA` | Opcional | URL `https://` do checkout Kiwify do plano **Empresa**. Quando ausente/inválida junto com o fallback, a landing mantém o formulário de cotação. |
| `NEXT_PUBLIC_BILLING_URL` | Opcional | URL `https://` do portal de cobrança/regularização para assinaturas `PastDue` ou `Suspended`. Quando ausente, o sistema recorre ao checkout do plano atual. |
| `NEXT_PUBLIC_CHECKOUT_URL` | Fallback | URL `https://` de checkout de contingência usada quando a variável específica do produto escolhido está ausente ou inválida. **Não** é usada para os ciclos Trimestral/Anual (evita vender o produto errado). |

Todas as URLs de checkout e cobrança devem usar esquema `https://`, ter no máximo 2048 caracteres e ser bem formadas. Valores inválidos são descartados com segurança.

## Configuração pós-pagamento no Kiwify

Para que o cliente retorne automaticamente à plataforma e visualize o novo plano sem precisar sair e entrar novamente, configure a URL de redirecionamento pós-compra em cada produto no painel do Kiwify para:

```text
https://app.singularsystem.com.br/checkout/retorno
```

## Desenvolvimento e testes

```bash
npm install
npm run dev
npm run build
npx jest
```
