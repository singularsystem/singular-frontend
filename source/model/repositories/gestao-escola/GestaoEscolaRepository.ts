import type {
  SchoolUsersPage,
  ProfessionalConfig,
  RegisterSchoolUserInput,
} from '../../entities/gestao-escola';

export interface GestaoEscolaRepository {
  listUsers(q: {
    page: number;
    pageSize: number;
    searchTerm?: string;
  }): Promise<SchoolUsersPage>;
  registerUser(data: RegisterSchoolUserInput): Promise<void>;
  deactivateUser(id: string): Promise<void>;
  getProfessionalConfig(): Promise<ProfessionalConfig>;
  updateProfessionalConfig(
    c: Pick<ProfessionalConfig, 'psychologistEnabled' | 'psychopedagogueEnabled'>
  ): Promise<void>;
}
