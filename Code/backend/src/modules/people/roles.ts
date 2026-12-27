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

/** Rahbarlar: sinflarni boshqaradi. O‘qituvchi, hisobchi va qabul mas’uli kirmaydi. */
export const LEADER_ROLES: readonly RoleCode[] = [
  'SCHOOL_ADMIN',
  'DIRECTOR',
  'ACADEMIC_MANAGER',
];

/** Maktab administratori ID orqali beradigan rollar. Ota-ona farzandi bilan bog‘lanib qo‘shiladi. */
export const ASSIGNABLE_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => role !== 'SCHOOL_ADMIN' && role !== 'PARENT',
);

/** Turniketdan karta bilan o‘tadigan rollar. */
export const CARD_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => !['SCHOOL_ADMIN', 'DIRECTOR', 'PARENT'].includes(role),
);

/** Rollar daraxti: raqam katta — yuqoriroq. Har kim faqat o‘zidan pastdagilarnikini ko‘radi. */
const RANK: Record<RoleCode, number> = {
  STUDENT: 0,
  PARENT: 0,
  TEACHER: 1,
  ACCOUNTANT: 1,
  ADMISSION_OFFICER: 1,
  ACADEMIC_MANAGER: 2,
  DIRECTOR: 3,
  SCHOOL_ADMIN: 4,
};

const rankOf = (roles: readonly RoleCode[]) =>
  Math.max(0, ...roles.map((role) => RANK[role]));

/** Bir nechta roli bor odamning eng yuqorisi hisobga olinadi. */
export const outranks = (
  viewer: readonly RoleCode[],
  subject: readonly RoleCode[],
): boolean => rankOf(viewer) > rankOf(subject);
