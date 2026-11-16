import type { GestaoEscolaRepository } from '@/source/model/repositories/gestao-escola/GestaoEscolaRepository';
import {
  ApiError,
  type SchoolUsersPage,
  type ProfessionalConfig,
  type RegisterSchoolUserInput,
} from '@/source/model/entities/gestao-escola';

export class GestaoEscolaRepositoryImpl implements GestaoEscolaRepository {
  private apiUrl: string;

  constructor(
    private secureFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
    apiUrl?: string
  ) {
    this.apiUrl = apiUrl || process.env.NEXT_PUBLIC_API_URL || '';
  }

  async listUsers(q: {
    page: number;
    pageSize: number;
    searchTerm?: string;
  }): Promise<SchoolUsersPage> {
    const params = new URLSearchParams({
      page: String(q.page),
      pageSize: String(q.pageSize),
      ...(q.searchTerm ? { searchTerm: q.searchTerm } : {}),
    });

    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/users/school?${params.toString()}`,
      { method: 'GET' }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.errorCode, err.message);
    }

    const json = await res.json();
    return {
      items: json.data?.items || [],
      total: json.total || 0,
      summary: json.data?.summary || { used: 0, max: 0 },
    };
  }

  async registerUser(data: RegisterSchoolUserInput): Promise<void> {
    const res = await this.secureFetch(`${this.apiUrl}/api/v1/users/register/school`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.errorCode, err.message);
    }
  }

  async deactivateUser(id: string): Promise<void> {
    const res = await this.secureFetch(`${this.apiUrl}/api/v1/users/school/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.errorCode, err.message);
    }
  }

  async getProfessionalConfig(): Promise<ProfessionalConfig> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/tenants/me/professional-config`,
      { method: 'GET' }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.errorCode, err.message);
    }

    const json = await res.json();
    return json.data;
  }

  async updateProfessionalConfig(
    c: Pick<ProfessionalConfig, 'psychologistEnabled' | 'psychopedagogueEnabled'>
  ): Promise<void> {
    const res = await this.secureFetch(
      `${this.apiUrl}/api/v1/tenants/me/professional-config`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(c),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(res.status, err.errorCode, err.message);
    }
  }
}
