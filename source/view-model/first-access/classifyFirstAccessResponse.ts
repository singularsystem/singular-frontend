import type {
  ClassifiedFirstAccessResponse,
  RawFirstAccessApiResponse,
} from "@/source/model/entities/first-access/FirstAccessTypes";

const DEFAULT_SUCCESS_MESSAGE =
  "Senha definida com sucesso. Você será redirecionado para o login.";
const DEFAULT_TOKEN_INVALID_MESSAGE =
  "Este link expirou, é inválido ou já foi utilizado. Solicite um novo link para continuar.";
const DEFAULT_PASSWORD_ERROR_MESSAGE =
  "A senha informada não atende aos requisitos de segurança. Verifique as regras e tente novamente.";
const DEFAULT_TEMPORARY_ERROR_MESSAGE =
  "Não foi possível conectar ao servidor no momento. Tente novamente em instantes.";

function extractUsableMessage(raw?: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function classifyFirstAccessResponse(
  response: RawFirstAccessApiResponse
): ClassifiedFirstAccessResponse {
  if (
    response.networkError ||
    response.timeout ||
    (typeof response.status === "number" && response.status >= 500)
  ) {
    return {
      state: "network-error",
      message: DEFAULT_TEMPORARY_ERROR_MESSAGE,
      canResend: false,
    };
  }

  const bodyMessage = extractUsableMessage(response.body?.message);

  if (response.status === 200) {
    return {
      state: "success",
      message: bodyMessage ?? DEFAULT_SUCCESS_MESSAGE,
      canResend: false,
    };
  }

  if (response.body?.data?.expiredOrInvalidToken === true) {
    return {
      state: "token-invalid",
      message: bodyMessage ?? DEFAULT_TOKEN_INVALID_MESSAGE,
      canResend: response.body?.data?.canResend ?? true,
    };
  }

  return {
    state: "password-error",
    message: bodyMessage ?? DEFAULT_PASSWORD_ERROR_MESSAGE,
    canResend: Boolean(response.body?.data?.canResend),
  };
}
