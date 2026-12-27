import { Access, type Permission, withImplied } from './permissions.js';
import {
  outranks,
  ROLE_DEFAULTS,
  subordinatesOf,
  SYSTEM_ROLES,
  type SystemRoleCode,
} from './roles.js';

const tree = SYSTEM_ROLES.map((code) => ({
  id: code,
  code,
  superiorIds: [...(ROLE_DEFAULTS[code].superiors ?? [])],
}));
const above = (viewer: SystemRoleCode[], subject: SystemRoleCode[]) =>
  outranks(tree, viewer, subject);

describe('rollar daraxti', () => {
  it('yuqoridagi pastdagini ko‘radi, pastdagi yuqoridagini ko‘rmaydi', () => {
    expect(above(['TEACHER'], ['STUDENT'])).toBe(true);
    expect(above(['ACCOUNTANT'], ['STUDENT'])).toBe(true);
    expect(above(['DIRECTOR'], ['TEACHER'])).toBe(true);
    expect(above(['PRIMARY_HEAD'], ['TEACHER'])).toBe(true);
    expect(above(['SCHOOL_ADMIN'], ['DIRECTOR'])).toBe(true);
    expect(above(['TEACHER'], ['DIRECTOR'])).toBe(false);
    expect(above(['DIRECTOR'], ['SCHOOL_ADMIN'])).toBe(false);
  });

  it('teng va boshqa shoxdagilar bir-birinikini ko‘rmaydi', () => {
    expect(above(['TEACHER'], ['TEACHER'])).toBe(false);
    expect(above(['ACCOUNTANT'], ['TEACHER'])).toBe(false);
    expect(above(['STUDENT'], ['STUDENT'])).toBe(false);
    expect(above(['PARENT'], ['STUDENT'])).toBe(false);
  });

  it('odamning hamma rollari hisobga olinadi', () => {
    expect(above(['PARENT', 'TEACHER'], ['STUDENT'])).toBe(true);
    expect(above(['TEACHER'], ['STUDENT', 'TEACHER'])).toBe(false);
    expect(above(['HEAD_OF_TEACHERS'], ['TEACHER', 'ACCOUNTANT'])).toBe(false);
  });

  it('administratorga hamma xodim roli bo‘ysunadi', () => {
    expect([...subordinatesOf(tree, ['SCHOOL_ADMIN'])].toSorted()).toEqual(
      SYSTEM_ROLES.filter(
        (code) => !['SCHOOL_ADMIN', 'STUDENT', 'PARENT'].includes(code),
      ).toSorted(),
    );
  });
});

describe('huquqlar', () => {
  const access = new Access('maktab', [
    { permissions: ['CLASSES_VIEW'], scope: { kind: 'all' } },
    {
      permissions: ['CLASSES_VIEW', 'CLASSES_MANAGE'],
      scope: { kind: 'grades', from: 1, to: 4 },
    },
    {
      permissions: ['STUDENTS_VIEW'],
      scope: { kind: 'classes', ids: ['c7'] },
    },
  ]);

  it('rollar yig‘iladi, doira har huquq uchun alohida', () => {
    expect(access.list()).toEqual([
      'STUDENTS_VIEW',
      'CLASSES_VIEW',
      'CLASSES_MANAGE',
    ]);
    expect(access.canAll('CLASSES_VIEW')).toBe(true);
    expect(access.canAll('CLASSES_MANAGE')).toBe(false);
    expect(access.grades('CLASSES_MANAGE')).toEqual([1, 2, 3, 4]);
    expect(access.coversClass('STUDENTS_VIEW', { id: 'c7', grade: 7 })).toBe(
      true,
    );
    expect(access.coversClass('STUDENTS_VIEW', { id: 'c8', grade: 7 })).toBe(
      false,
    );
  });

  it('o‘zida yo‘q huquq yoki kengroq doira berilmaydi', () => {
    const grant = (permission: Permission, from: number, to: number) =>
      access.coversGrant({
        permissions: [permission],
        scope: { kind: 'grades', from, to },
      });
    expect(grant('CLASSES_MANAGE', 2, 3)).toBe(true);
    expect(grant('CLASSES_MANAGE', 2, 5)).toBe(false);
    expect(grant('STUDENTS_VIEW', 7, 7)).toBe(false);
    expect(
      access.coversGrant({
        permissions: ['CLASSES_MANAGE'],
        scope: { kind: 'all' },
      }),
    ).toBe(false);
  });

  it('boshqarish huquqi ko‘rishni ham beradi', () => {
    expect(withImplied(['CLASSES_MANAGE', 'GATE_OPEN'])).toEqual([
      'CLASSES_VIEW',
      'CLASSES_MANAGE',
      'GATE_OPEN',
    ]);
  });
});
