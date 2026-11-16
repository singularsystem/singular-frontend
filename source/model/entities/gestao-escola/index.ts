export interface SchoolUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  lastLogin: string | null;
}

export interface SchoolUsersSummary {
  used: number;
  max: number; // max = 0: ilimitado
}

export interface SchoolUsersPage {
  items: SchoolUser[];
  total: number;
  summary: SchoolUsersSummary;
}

export interface ProfessionalConfig {
  psychologistEnabled: boolean;
  psychopedagogueEnabled: boolean;
  socialWorkEnabled: boolean;
}

export type SchoolUserType = 'Teacher' | 'Psychologist' | 'Psychopedagogue';

export interface RegisterSchoolUserInput {
  fullName: string;
  email: string;
  type: SchoolUserType;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public errorCode?: string,
    message?: string
  ) {
    super(message || `Erro da API (${status})`);
    this.name = 'ApiError';
  }
}
