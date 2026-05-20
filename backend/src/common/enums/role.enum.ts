export enum Role {
  ADMIN = 'admin',
  AGENT = 'agent',
  USER = 'user',
}

export const ROLE_LABELS_MN: Record<Role, string> = {
  [Role.ADMIN]: 'Админ',
  [Role.AGENT]: 'Агент',
  [Role.USER]: 'Хэрэглэгч',
};
