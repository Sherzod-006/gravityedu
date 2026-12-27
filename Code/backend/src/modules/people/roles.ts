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

/** Xodim rollari. Administrator rolini platforma beradi, u maktab ichida berilmaydi va olinmaydi. */
export const STAFF_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => role !== 'STUDENT' && role !== 'PARENT',
);

/** Maktab administratori ID orqali beradigan rollar. Ota-ona farzandi bilan bog‘lanib qo‘shiladi. */
export const ASSIGNABLE_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => role !== 'SCHOOL_ADMIN' && role !== 'PARENT',
);

/** Turniketdan karta bilan o‘tadigan rollar. */
export const CARD_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => !['SCHOOL_ADMIN', 'DIRECTOR', 'PARENT'].includes(role),
);
