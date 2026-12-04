import { IssuerProfile, UpdateIssuerProfileDto } from "../entities/issuer-profile";

export class AdminIssuerProfileRepository {
  private apiUrl: string;
  private secureFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

  constructor(
    secureFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
    apiUrl?: string
  ) {
    this.secureFetch = secureFetch;
    this.apiUrl = apiUrl || process.env.NEXT_PUBLIC_API_URL || "";
  }

  async getProfile(userId: string): Promise<IssuerProfile> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/users/${encodeURIComponent(userId)}/issuer-profile`,
      {
        method: "GET",
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: "Erro ao obter perfil do emissor" }));
      throw new Error(err.message || `Erro ao obter perfil do emissor (${res.status})`);
    }

    return await res.json();
  }

  async updateProfile(userId: string, dto: UpdateIssuerProfileDto): Promise<IssuerProfile> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/users/${encodeURIComponent(userId)}/issuer-profile`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dto),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: "Erro ao salvar perfil" }));
      throw new Error(err.message || `Erro ao salvar perfil (${res.status})`);
    }

    return await res.json();
  }

  async uploadLogo(userId: string, file: File): Promise<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/admin/users/${encodeURIComponent(userId)}/issuer-profile/logo`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: "Erro no envio do logotipo" }));
      throw new Error(err.message || `Erro ao enviar logotipo (${res.status})`);
    }

    return await res.json();
  }
}
