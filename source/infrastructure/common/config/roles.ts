export const ADMIN_ROLE = "ADMIN" as const;
export const TEACHER_ROLE = "TEACHER" as const;
export const SCHOOL_ADMIN_ROLE = "SCHOOLADMIN" as const;
export const AUTONOMOUS_PROFESSIONAL_ROLE = "AUTONOMOUSPROFESSIONAL" as const;
export const SECRETARY_ROLE = "SECRETARY" as const;

export function isAdmin(roles?: readonly string[] | null): boolean {
  if (!Array.isArray(roles)) {
    return false;
  }
  return roles.some(
    (role) => typeof role === "string" && role.toUpperCase() === ADMIN_ROLE,
  );
}

export function isTeacher(roles?: readonly string[] | null): boolean {
  if (!Array.isArray(roles)) {
    return false;
  }
  return roles.some(
    (role) => typeof role === "string" && role.toUpperCase() === TEACHER_ROLE,
  );
}

export function isSchoolAdmin(roles?: readonly string[] | null): boolean {
  if (!Array.isArray(roles)) {
    return false;
  }
  return roles.some(
    (role) => typeof role === "string" && role.toUpperCase() === SCHOOL_ADMIN_ROLE,
  );
}

export function isAutonomousProfessional(roles?: readonly string[] | null): boolean {
  if (!Array.isArray(roles)) {
    return false;
  }
  return roles.some(
    (role) => typeof role === "string" && role.toUpperCase() === AUTONOMOUS_PROFESSIONAL_ROLE,
  );
}

export function isSecretary(roles?: readonly string[] | null): boolean {
  if (!Array.isArray(roles)) {
    return false;
  }
  return roles.some(
    (role) => typeof role === "string" && role.toUpperCase() === SECRETARY_ROLE,
  );
}
