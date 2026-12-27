/** Maktab rollari (Plan/03-platform-administration/05-user-role-requests.md). */
export const ROLE_CODES = [
  'SCHOOL_ADMIN',
  'DIRECTOR',
  'ACADEMIC_MANAGER',
  'TEACHER',
  'ACCOUNTANT',
  'ADMISSION_OFFICER',
  'STUDENT',
  'PARENT',
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];
