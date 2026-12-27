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
  type SchoolAccess,
} from '../people/memberships.service.js';
import type { Permission } from '../people/permissions.js';

interface SchoolRequest extends AuthenticatedRequest {
  membership: SchoolAccess;
}

const NEEDED = 'neededPermissions';

/**
 * `SchoolMemberGuard` bilan birga: a’zoda shu huquqlardan kamida bittasi bo‘lsin.
 * Doirasi cheklangan huquqda qaysi sinf ochiqligini servis `membership.access` orqali tekshiradi.
 */
export const Allow = (...permissions: Permission[]) =>
  SetMetadata(NEEDED, permissions);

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
    const needed = this.reflector.getAllAndOverride<Permission[] | undefined>(
      NEEDED,
      [context.getHandler(), context.getClass()],
    );
    if (needed && !needed.some((item) => membership.access.can(item))) {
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
  (_: unknown, context: ExecutionContext): SchoolAccess =>
    context.switchToHttp().getRequest<SchoolRequest>().membership,
);
