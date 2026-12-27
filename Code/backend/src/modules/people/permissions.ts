import type { Prisma } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';

/** Rolga beriladigan huquqlar. Yangi modul o‘zinikini shu ro‘yxatga qo‘shadi. */
export const PERMISSIONS = [
  'STAFF_VIEW',
  'STAFF_ASSIGN',
  'STUDENTS_VIEW',
  'STUDENTS_ADD',
  'CLASSES_VIEW',
  'CLASSES_MANAGE',
  'GUARDIANS_VIEW',
  'GUARDIANS_MANAGE',
  'STATISTICS_VIEW',
  'ACTIVITY_VIEW',
  'GATE_OPEN',
  'ROLES_MANAGE',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

/** Boshqarish uchun avval ko‘rish kerak. */
const IMPLIES: Partial<Record<Permission, Permission>> = {
  STAFF_ASSIGN: 'STAFF_VIEW',
  STUDENTS_ADD: 'STUDENTS_VIEW',
  CLASSES_MANAGE: 'CLASSES_VIEW',
  GUARDIANS_MANAGE: 'GUARDIANS_VIEW',
};

/** Ayrim sinflar bilan cheklansa bo‘ladiganlar. Qolgani faqat butun maktab bo‘yicha beriladi. */
export const SCOPED_PERMISSIONS: readonly Permission[] = [
  'STUDENTS_VIEW',
  'CLASSES_VIEW',
  'CLASSES_MANAGE',
  'GUARDIANS_VIEW',
  'GUARDIANS_MANAGE',
  'ACTIVITY_VIEW',
];

/** Takrorsiz, doimiy tartibda va kerakli "ko‘rish" huquqlari bilan. */
export const withImplied = (permissions: readonly Permission[]) =>
  PERMISSIONS.filter(
    (permission) =>
      permissions.includes(permission) ||
      permissions.some((given) => IMPLIES[given] === permission),
  );

export type Scope =
  | { kind: 'all' }
  | { kind: 'grades'; from: number; to: number }
  /** Sinf rahbarining o‘z sinflari. */
  | { kind: 'classes'; ids: string[] };

export interface Grant {
  permissions: readonly Permission[];
  scope: Scope;
}

const GRADES = Array.from({ length: 11 }, (_, index) => index + 1);
const NOTHING = { id: { in: [] as string[] } };

/** Shaxsning bitta maktabdagi huquqlari: hamma rollarining yig‘indisi. */
export class Access {
  constructor(
    private readonly schoolId: string,
    private readonly grants: readonly Grant[],
  ) {}

  private scopes(permission: Permission): Scope[] {
    return this.grants
      .filter(({ permissions }) => permissions.includes(permission))
      .map(({ scope }) => scope);
  }

  /** Hech bo‘lmasa qaysidir sinf doirasida bor. */
  can(permission: Permission): boolean {
    return this.scopes(permission).length > 0;
  }

  /** Butun maktab bo‘yicha bor. */
  canAll(permission: Permission): boolean {
    return this.scopes(permission).some(({ kind }) => kind === 'all');
  }

  list(): Permission[] {
    return PERMISSIONS.filter((permission) => this.can(permission));
  }

  /** To‘liq ochiq darajalar. Faqat o‘z sinfi bor rahbarda bo‘sh. */
  grades(permission: Permission): number[] {
    const scopes = this.scopes(permission);
    return GRADES.filter((grade) =>
      scopes.some(
        (scope) =>
          scope.kind === 'all' ||
          (scope.kind === 'grades' && scope.from <= grade && grade <= scope.to),
      ),
    );
  }

  coversClass(
    permission: Permission,
    group: { id: string; grade: number },
  ): boolean {
    return (
      this.grades(permission).includes(group.grade) ||
      this.scopes(permission).some(
        (scope) => scope.kind === 'classes' && scope.ids.includes(group.id),
      )
    );
  }

  /** Shu doiradagi huquqni boshqaga berishga yetadimi. */
  coversGrant({ permissions, scope }: Grant): boolean {
    return permissions.every((permission) => {
      if (this.canAll(permission)) return true;
      if (scope.kind !== 'grades') return false;
      const own = this.grades(permission);
      return GRADES.every(
        (grade) =>
          grade < scope.from || grade > scope.to || own.includes(grade),
      );
    });
  }

  classes(permission: Permission): Prisma.ClassGroupWhereInput {
    if (this.canAll(permission)) return {};
    const scopes = this.scopes(permission);
    if (scopes.length === 0) return NOTHING;
    return {
      OR: scopes.map((scope) =>
        scope.kind === 'grades'
          ? { gradeLevel: { number: { gte: scope.from, lte: scope.to } } }
          : { id: { in: scope.kind === 'classes' ? scope.ids : [] } },
      ),
    };
  }

  /** `classes` ning teskarisi. Prisma `NOT: {}` ni "hammasi" deb o‘qiydi, shuning uchun alohida. */
  classesOutside(permission: Permission): Prisma.ClassGroupWhereInput {
    return this.canAll(permission)
      ? NOTHING
      : { NOT: this.classes(permission) };
  }

  /** O‘quvchining hozirgi sinfi doirada bo‘lsin. Sinfi yo‘q o‘quvchi faqat butun maktab doirasida ko‘rinadi. */
  students(permission: Permission): Prisma.PersonWhereInput {
    if (this.canAll(permission)) return {};
    if (!this.can(permission)) return NOTHING;
    return {
      enrollments: {
        some: {
          schoolId: this.schoolId,
          status: 'ACTIVE',
          academicYear: currentYear(),
          classGroup: this.classes(permission),
        },
      },
    };
  }
}

export const currentYear = () => {
  const day = today();
  return { startsOn: { lte: day }, endsOn: { gte: day } };
};
