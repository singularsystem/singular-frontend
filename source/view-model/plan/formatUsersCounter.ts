export function formatUsersCounter(used = 0, max = 0): string {
  if (max <= 0) {
    return `${used} usuários (ilimitado)`;
  }
  return `${used} de ${max} usuários`;
}
