import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type SchoolRole } from '../../../generated/prisma/client.js';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  type Access,
  type Permission,
  SCOPED_PERMISSIONS,
  withImplied,
} from './permissions.js';
import {
  FIXED_ROLES,
  outranks,
  ROLE_CODES,
  ROLE_DEFAULTS,
  type RoleCode,
  type RoleNode,
  roleLabel,
  scopeOf,
  subordinatesOf,
  SYSTEM_ROLES,
  type SystemRoleCode,
  UNASSIGNABLE_ROLES,
} from './roles.js';
import type { SchoolRoleDto } from './school-roles.dto.js';

/** Kim ish ko‘ryapti: rollari va ulardan yig‘ilgan huquqlari. */
export interface Actor {
  roleIds: string[];
  access: Access;
}

export interface SchoolRoleView {
  id: string;
  code: RoleCode;
  /** Tizim rolida `null`. */
  name: string | null;
  superiorIds: string[];
  gradeFrom: number | null;
  gradeTo: number | null;
  permissions: Permission[];
  memberCount: number;
  /** So‘ragan odam bu rolni o‘zgartira yoki birovga bera oladimi. */
  editable: boolean;
  assignable: boolean;
}

type RoleRow = SchoolRole & RoleNode;

const invalid = (field: string, code: string, message: string) =>
  new AppException(HttpStatus.CONFLICT, code, message, { [field]: [message] });

const tooHigh = () =>
  new AppException(
    HttpStatus.FORBIDDEN,
    'ROLE_TOO_HIGH',
    'Faqat o‘zingizdan pastdagi rolni va o‘zingizda bor huquqni boshqara olasiz.',
  );

/** Maktab rollari: daraxt, doira va huquqlar. */
@Injectable()
export class SchoolRolesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Tizim rolining shu maktabdagi yozuvi. Yangi maktabda rollar birinchi kerak bo‘lganda ochiladi. */
  async idOf(schoolId: string, code: SystemRoleCode): Promise<string> {
    const find = () =>
      this.prisma.schoolRole.findFirst({
        where: { schoolId, code },
        select: { id: true },
      });
    const role = await find();
    if (role) return role.id;
    await this.install(schoolId);
    return ((await find()) as { id: string }).id;
  }

  /** Amaldagi rollar daraxti. */
  async tree(
    schoolId: string,
    client: Prisma.TransactionClient = this.prisma,
  ): Promise<RoleRow[]> {
    const roles = await client.schoolRole.findMany({
      where: { schoolId, archivedAt: null },
      include: { superiors: { select: { superiorId: true } } },
    });
    return roles.map(({ superiors, ...role }) => ({
      ...role,
      superiorIds: superiors.map(({ superiorId }) => superiorId),
    }));
  }

  async outranks(
    schoolId: string,
    viewerRoleIds: string[],
    subjectRoleIds: string[],
  ): Promise<boolean> {
    return outranks(await this.tree(schoolId), viewerRoleIds, subjectRoleIds);
  }

  async list(schoolId: string, actor: Actor): Promise<SchoolRoleView[]> {
    const [tree, counts] = await Promise.all([
      this.tree(schoolId),
      this.prisma.schoolMembership.groupBy({
        by: ['roleId'],
        where: { schoolId, status: 'ACTIVE' },
        _count: true,
      }),
    ]);
    const members = new Map(
      counts.map(({ roleId, _count }) => [roleId, _count]),
    );
    const below = subordinatesOf(tree, actor.roleIds);
    const order = ({ code }: RoleRow) => ROLE_CODES.indexOf(code as RoleCode);
    return tree
      .toSorted(
        (a, b) =>
          order(a) - order(b) || (a.name ?? '').localeCompare(b.name ?? ''),
      )
      .map((role) => ({
        id: role.id,
        code: role.code as RoleCode,
        name: role.name,
        superiorIds: role.superiorIds,
        gradeFrom: role.gradeFrom,
        gradeTo: role.gradeTo,
        permissions: role.permissions as Permission[],
        memberCount: members.get(role.id) ?? 0,
        editable:
          actor.access.can('ROLES_MANAGE') &&
          below.has(role.id) &&
          !FIXED_ROLES.includes(role.code as RoleCode),
        assignable: this.canAssign(actor, role, below),
      }));
  }

  /** Rolni berishga ruxsat bormi. `role` shu maktabniki va o‘chirilmagan. */
  async assertAssignable(
    schoolId: string,
    roleId: string,
    actor: Actor,
  ): Promise<{ id: string; code: RoleCode; label: string }> {
    const tree = await this.tree(schoolId);
    const role = tree.find(({ id }) => id === roleId);
    if (!role) throw new NotFoundException();
    const code = role.code as RoleCode;
    if (UNASSIGNABLE_ROLES.includes(code)) throw this.notAssignable();
    if (!this.canAssign(actor, role, subordinatesOf(tree, actor.roleIds)))
      throw tooHigh();
    return { id: role.id, code, label: roleLabel(role) };
  }

  /** Kimning roli tugatilishi mumkin: huquqi kengroq bo‘lsa ham, o‘zidan pastda bo‘lsa yetadi. */
  async endableIds(schoolId: string, actor: Actor): Promise<Set<string>> {
    const tree = await this.tree(schoolId);
    const below = subordinatesOf(tree, actor.roleIds);
    return new Set(
      tree
        .filter(({ id, code }) =>
          code === 'STUDENT'
            ? actor.access.can('STUDENTS_ADD')
            : !UNASSIGNABLE_ROLES.includes(code as RoleCode) &&
              actor.access.can('STAFF_ASSIGN') &&
              below.has(id),
        )
        .map(({ id }) => id),
    );
  }

  notAssignable() {
    return new AppException(
      HttpStatus.FORBIDDEN,
      'ROLE_NOT_ASSIGNABLE',
      'Bu rol maktab ichida berilmaydi va bekor qilinmaydi.',
    );
  }

  tooHigh = tooHigh;

  create(schoolId: string, dto: SchoolRoleDto, actor: Actor): Promise<string> {
    return this.change(schoolId, async (tx, tree) => {
      if (dto.name === null)
        throw invalid('name', 'ROLE_NAME_REQUIRED', 'Rol nomini kiriting.');
      const data = this.check(tree, dto, actor);
      const { id } = await tx.schoolRole.create({
        data: { ...data, schoolId, code: 'CUSTOM', name: dto.name },
      });
      await this.link(tx, id, dto.superiorIds);
      return id;
    });
  }

  update(
    schoolId: string,
    id: string,
    dto: SchoolRoleDto,
    actor: Actor,
  ): Promise<string> {
    return this.change(schoolId, async (tx, tree) => {
      const role = this.findEditable(tree, id, actor);
      const custom = role.code === 'CUSTOM';
      if (custom && dto.name === null)
        throw invalid('name', 'ROLE_NAME_REQUIRED', 'Rol nomini kiriting.');
      const data = this.check(tree, dto, actor, role);
      await tx.schoolRole.update({
        where: { id },
        data: { ...data, ...(custom && { name: dto.name }) },
      });
      await tx.schoolRoleSuperior.deleteMany({ where: { roleId: id } });
      await this.link(tx, id, dto.superiorIds);
      return roleLabel({ ...role, ...(custom && { name: dto.name }) });
    });
  }

  /** Maktab qo‘shgan rolni o‘chiradi. Odami yoki unga bo‘ysunadigan roli bo‘lsa, avval ular ko‘chiriladi. */
  archive(schoolId: string, id: string, actor: Actor): Promise<string> {
    return this.change(schoolId, async (tx, tree) => {
      const role = this.findEditable(tree, id, actor);
      if (role.code !== 'CUSTOM') {
        throw new AppException(
          HttpStatus.CONFLICT,
          'SYSTEM_ROLE',
          'Platforma bilan kelgan rol o‘chirilmaydi.',
        );
      }
      // Shu payt birovga berilayotgan bo‘lsa, tugashini kutadi (memberships.service.ts, openRole).
      await tx.$queryRaw`SELECT 1 FROM "SchoolRole" WHERE "id" = ${id}::uuid FOR UPDATE`;
      const members = await tx.schoolMembership.count({
        where: { roleId: id, status: { not: 'ENDED' } },
      });
      if (members > 0) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'ROLE_IN_USE',
          'Bu rolda odam bor. Avval ularga boshqa rol bering.',
        );
      }
      if (tree.some(({ superiorIds }) => superiorIds.includes(id))) {
        throw new AppException(
          HttpStatus.CONFLICT,
          'ROLE_HAS_SUBORDINATES',
          'Bu rolga boshqa rollar bo‘ysunadi. Avval ularni boshqa rahbarga o‘tkazing.',
        );
      }
      await tx.schoolRole.update({
        where: { id },
        data: { archivedAt: new Date() },
      });
      return roleLabel(role);
    });
  }

  private canAssign(actor: Actor, role: RoleRow, below: Set<string>): boolean {
    const code = role.code as RoleCode;
    if (code === 'STUDENT') return actor.access.can('STUDENTS_ADD');
    return (
      !UNASSIGNABLE_ROLES.includes(code) &&
      actor.access.can('STAFF_ASSIGN') &&
      below.has(role.id) &&
      actor.access.coversGrant({
        permissions: role.permissions as Permission[],
        scope: scopeOf(role),
      })
    );
  }

  private findEditable(tree: RoleRow[], id: string, actor: Actor): RoleRow {
    const role = tree.find((item) => item.id === id);
    if (!role) throw new NotFoundException();
    if (
      FIXED_ROLES.includes(role.code as RoleCode) ||
      !subordinatesOf(tree, actor.roleIds).has(id)
    )
      throw tooHigh();
    return role;
  }

  /** Doira, huquq va daraxt qoidalari. `current` — tahrirlanayotgan rol. */
  private check(
    tree: RoleRow[],
    { name, superiorIds, gradeFrom, gradeTo, ...dto }: SchoolRoleDto,
    actor: Actor,
    current?: RoleRow,
  ) {
    if ((ROLE_CODES as readonly (string | null)[]).includes(name))
      throw invalid('name', 'ROLE_EXISTS', 'Bunday nomli rol bor.');
    if (
      (gradeFrom === null) !== (gradeTo === null) ||
      (gradeFrom !== null && gradeTo !== null && gradeFrom > gradeTo)
    )
      throw invalid(
        'gradeTo',
        'ROLE_SCOPE_INVALID',
        'Sinflar doirasini tekshiring.',
      );
    const permissions = withImplied(dto.permissions);
    const limited = gradeFrom !== null || current?.code === 'HOMEROOM_TEACHER';
    if (
      (current?.code === 'HOMEROOM_TEACHER' && gradeFrom !== null) ||
      (limited && permissions.some((p) => !SCOPED_PERMISSIONS.includes(p)))
    )
      throw invalid(
        'permissions',
        'ROLE_SCOPE_INVALID',
        'Ayrim huquqlar faqat butun maktab bo‘yicha beriladi.',
      );

    // O‘zida yo‘q huquqni bera olmaydi. Rolda avvaldan bori o‘z joyida qolishi mumkin.
    const scope = scopeOf({ gradeFrom, gradeTo });
    const sameScope =
      current?.gradeFrom === gradeFrom && current?.gradeTo === gradeTo;
    const added = permissions.filter(
      (permission) => !(sameScope && current?.permissions.includes(permission)),
    );
    if (!actor.access.coversGrant({ permissions: added, scope }))
      throw tooHigh();

    const below = subordinatesOf(tree, actor.roleIds);
    const mine = (id: string) => actor.roleIds.includes(id) || below.has(id);
    const own = current ? subordinatesOf(tree, [current.id]) : new Set();
    for (const id of superiorIds) {
      const superior = tree.find((role) => role.id === id);
      if (
        !superior ||
        ['STUDENT', 'PARENT', 'HOMEROOM_TEACHER'].includes(superior.code)
      )
        throw invalid(
          'superiorIds',
          'ROLE_SUPERIOR_INVALID',
          'Bu rolga bo‘ysunib bo‘lmaydi.',
        );
      if (id === current?.id || own.has(id))
        throw invalid(
          'superiorIds',
          'ROLE_SUPERIOR_INVALID',
          'Rol o‘ziga yoki o‘zidan pastdagi rolga bo‘ysuna olmaydi.',
        );
    }
    const before = current?.superiorIds ?? [];
    const moved = [
      ...superiorIds.filter((id) => !before.includes(id)),
      ...before.filter((id) => !superiorIds.includes(id)),
    ];
    if (!moved.every(mine) || !superiorIds.some(mine)) throw tooHigh();
    return { gradeFrom, gradeTo, permissions };
  }

  private async link(
    tx: Prisma.TransactionClient,
    roleId: string,
    superiorIds: string[],
  ): Promise<void> {
    await tx.schoolRoleSuperior.createMany({
      data: superiorIds.map((superiorId) => ({ roleId, superiorId })),
    });
  }

  /** Daraxt o‘zgarishlari navbat bilan bajariladi: parallel tahrirdan halqa chiqmasin. */
  private async change<T>(
    schoolId: string,
    run: (tx: Prisma.TransactionClient, tree: RoleRow[]) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM "School" WHERE "id" = ${schoolId}::uuid FOR UPDATE`;
        return run(tx, await this.tree(schoolId, tx));
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      )
        throw invalid('name', 'ROLE_EXISTS', 'Bunday nomli rol bor.');
      throw error;
    }
  }

  private async install(schoolId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "School" WHERE "id" = ${schoolId}::uuid FOR UPDATE`;
      if ((await tx.schoolRole.count({ where: { schoolId } })) > 0) return;
      const roles = await tx.schoolRole.createManyAndReturn({
        data: SYSTEM_ROLES.map((code) => {
          const { permissions, grades } = ROLE_DEFAULTS[code];
          return {
            schoolId,
            code,
            permissions: withImplied(permissions),
            gradeFrom: grades?.[0],
            gradeTo: grades?.[1],
          };
        }),
      });
      const ids = new Map(roles.map(({ code, id }) => [code, id]));
      await tx.schoolRoleSuperior.createMany({
        data: SYSTEM_ROLES.flatMap((code) =>
          (ROLE_DEFAULTS[code].superiors ?? []).map((superior) => ({
            roleId: ids.get(code) as string,
            superiorId: ids.get(superior) as string,
          })),
        ),
      });
    });
  }
}
