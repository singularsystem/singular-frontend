/**
 * Feature flags do frontend.
 *
 * Neckbook (Livro Didático + gestão de cotas de municípios) fica desativado
 * por padrão até o lançamento oficial do módulo.
 * Para reativar no futuro, defina NEXT_PUBLIC_ENABLE_NECKBOOK=true.
 */
export const isNeckbookEnabled =
  process.env.NEXT_PUBLIC_ENABLE_NECKBOOK === "true";
