import { type Permission, PERMISSIONS, type Scope } from './permissions.js';

/** Platforma bilan keladigan rollar va maktab o‘zi qo‘shganlarining umumiy kodi (CUSTOM). */
export const ROLE_CODES = [
  'SCHOOL_ADMIN',
  'DIRECTOR',
  'DEPUTY_DIRECTOR',
  'HEAD_OF_TEACHERS',
  'HEAD_OF_STUDENTS',
  'PRIMARY_HEAD',
  'SENIOR_HEAD',
  'ACADEMIC_MANAGER',
  'TEACHER',
  'HOMEROOM_TEACHER',
  'ACCOUNTANT',
  'ADMISSION_OFFICER',
  'STUDENT',
  'PARENT',
  'CUSTOM',
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];
export type SystemRoleCode = Exclude<RoleCode, 'CUSTOM'>;

/**
 * A’zolik sifatida berilmaydigan rollar: administratorni platforma tayinlaydi, ota-ona farzandi orqali,
 * sinf rahbari esa sinfga biriktirilganda paydo bo‘ladi.
 */
export const UNASSIGNABLE_ROLES: readonly RoleCode[] = [
  'SCHOOL_ADMIN',
  'HOMEROOM_TEACHER',
  'PARENT',
];

/** Huquqlari o‘zgarmaydigan rollar: administrator cheklansa maktab boshqaruvsiz qoladi. */
export const FIXED_ROLES: readonly RoleCode[] = [
  'SCHOOL_ADMIN',
  'STUDENT',
  'PARENT',
];

/** Xodim rollari. */
export const STAFF_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) => !['STUDENT', 'PARENT', 'HOMEROOM_TEACHER'].includes(role),
);

/** Turniketdan karta bilan o‘tadigan rollar. */
export const CARD_ROLES: readonly RoleCode[] = ROLE_CODES.filter(
  (role) =>
    !['SCHOOL_ADMIN', 'DIRECTOR', 'PARENT', 'HOMEROOM_TEACHER'].includes(role),
);

interface RoleDefaults {
  permissions: readonly Permission[];
  superiors?: readonly SystemRoleCode[];
  grades?: readonly [from: number, to: number];
}

const VIEWER: readonly Permission[] = ['CLASSES_VIEW', 'GUARDIANS_VIEW'];
const HEAD: readonly Permission[] = [
  'STUDENTS_VIEW',
  'CLASSES_VIEW',
  'CLASSES_MANAGE',
  'GUARDIANS_VIEW',
];
const HEADS = ['PRIMARY_HEAD', 'SENIOR_HEAD'] as const;

/** Yangi maktab shu holatda ochiladi, keyin har maktab o‘zinikini o‘zgartiradi (Plan/QARORLAR.md). */
export const ROLE_DEFAULTS: Record<SystemRoleCode, RoleDefaults> = {
  SCHOOL_ADMIN: { permissions: PERMISSIONS },
  DIRECTOR: {
    permissions: ['STAFF_VIEW', ...HEAD, 'STATISTICS_VIEW', 'ACTIVITY_VIEW'],
    superiors: ['SCHOOL_ADMIN'],
  },
  DEPUTY_DIRECTOR: {
    permissions: ['STAFF_VIEW', ...HEAD, 'STATISTICS_VIEW'],
    superiors: ['DIRECTOR'],
  },
  HEAD_OF_TEACHERS: {
    permissions: ['STAFF_VIEW', ...VIEWER],
    superiors: ['DIRECTOR'],
  },
  HEAD_OF_STUDENTS: {
    permissions: ['STUDENTS_VIEW', ...VIEWER],
    superiors: ['DIRECTOR'],
  },
  PRIMARY_HEAD: { permissions: HEAD, superiors: ['DIRECTOR'], grades: [1, 4] },
  SENIOR_HEAD: { permissions: HEAD, superiors: ['DIRECTOR'], grades: [5, 11] },
  ACADEMIC_MANAGER: {
    permissions: ['CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW'],
    superiors: ['DIRECTOR'],
  },
  TEACHER: {
    permissions: VIEWER,
    superiors: ['HEAD_OF_TEACHERS', ...HEADS, 'ACADEMIC_MANAGER'],
  },
  HOMEROOM_TEACHER: {
    permissions: ['STUDENTS_VIEW', ...VIEWER],
    superiors: HEADS,
  },
  ACCOUNTANT: { permissions: VIEWER, superiors: ['DIRECTOR'] },
  ADMISSION_OFFICER: { permissions: VIEWER, superiors: ['DIRECTOR'] },
  STUDENT: { permissions: [] },
  PARENT: { permissions: [] },
};

export const SYSTEM_ROLES = Object.keys(ROLE_DEFAULTS) as SystemRoleCode[];

export const scopeOf = (role: {
  gradeFrom: number | null;
  gradeTo: number | null;
}): Scope =>
  role.gradeFrom !== null && role.gradeTo !== null
    ? { kind: 'grades', from: role.gradeFrom, to: role.gradeTo }
    : { kind: 'all' };

/** Ko‘rsatish uchun: maktab qo‘shgan rolning nomi yoki tizim rolining kodi (interfeys tarjima qiladi). */
export const roleLabel = (role: {
  code: string;
  name: string | null;
}): string => role.name ?? role.code;

/** Daraxt tuguni: rol va u bo‘ysunadigan rollar. */
export interface RoleNode {
  id: string;
  code: string;
  superiorIds: string[];
}

/** `ids` ga bevosita yoki bilvosita bo‘ysunadigan rollar. `ids` ning o‘zi kirmaydi, agar halqa bo‘lmasa. */
export function subordinatesOf(
  tree: readonly RoleNode[],
  ids: readonly string[],
): Set<string> {
  const found = new Set<string>();
  let layer = [...ids];
  while (layer.length > 0) {
    layer = tree
      .filter(
        ({ id, superiorIds }) =>
          !found.has(id) && superiorIds.some((above) => layer.includes(above)),
      )
      .map(({ id }) => id);
    for (const id of layer) found.add(id);
  }
  return found;
}

/** Yuqoridagi pastdagini ko‘radi, aksincha emas. O‘quvchi va ota-ona hamma xodimdan pastda turadi. */
export function outranks(
  tree: readonly RoleNode[],
  viewerRoleIds: readonly string[],
  subjectRoleIds: readonly string[],
): boolean {
  const isStaff = (id: string) =>
    STAFF_ROLES.includes(tree.find((role) => role.id === id)?.code as RoleCode);
  const below = subordinatesOf(tree, viewerRoleIds);
  return (
    viewerRoleIds.some(isStaff) &&
    subjectRoleIds.every((id) => !isStaff(id) || below.has(id))
  );
}
