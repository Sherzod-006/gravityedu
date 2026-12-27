import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isUUID } from 'class-validator';
import { AppException } from '../../common/errors/app.exception.js';
import type { AuthenticatedRequest } from '../auth/session.guard.js';
import {
  MembershipsService,
  type SchoolRoles,
} from '../people/memberships.service.js';
import type { RoleCode } from '../people/roles.js';

interface SchoolRequest extends AuthenticatedRequest {
  membership: SchoolRoles;
}

const ALLOWED_ROLES = 'allowedRoles';

/** `SchoolMemberGuard` bilan birga: a’zo shu rollardan kamida bittasiga ega bo‘lsin. */
export const AllowRoles = (...roles: RoleCode[]) =>
  SetMetadata(ALLOWED_ROLES, roles);

/**
 * Yo‘ldagi `:schoolId` maktabiga amaldagi a’zolikni talab qiladi. `SessionGuard` dan keyin qo‘yiladi.
 * Begona va mavjud bo‘lmagan maktab uchun javob bir xil: maktab borligi oshkor bo‘lmaydi.
 */
@Injectable()
export class SchoolMemberGuard implements CanActivate {
  constructor(
    private readonly memberships: MembershipsService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SchoolRequest>();
    const { schoolId } = request.params;
    const [membership] = isUUID(schoolId)
      ? await this.memberships.listSchools(
          request.user.personId,
          schoolId as string,
        )
      : [];
    if (!membership) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'SCHOOL_ACCESS_DENIED',
        'Bu maktab kabinetiga ruxsatingiz yo‘q.',
      );
    }
    const allowed = this.reflector.getAllAndOverride<RoleCode[] | undefined>(
      ALLOWED_ROLES,
      [context.getHandler(), context.getClass()],
    );
    if (allowed && !membership.roles.some((role) => allowed.includes(role))) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'ROLE_NOT_ALLOWED',
        'Bu bo‘lim sizning rolingizga ochiq emas.',
      );
    }
    request.membership = membership;
    return true;
  }
}

export const CurrentMembership = createParamDecorator(
  (_: unknown, context: ExecutionContext): SchoolRoles =>
    context.switchToHttp().getRequest<SchoolRequest>().membership,
);
