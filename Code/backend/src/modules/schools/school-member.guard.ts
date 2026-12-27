import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { AppException } from '../../common/errors/app.exception.js';
import type { AuthenticatedRequest } from '../auth/session.guard.js';
import {
  MembershipsService,
  type SchoolRoles,
} from '../people/memberships.service.js';

interface SchoolRequest extends AuthenticatedRequest {
  membership: SchoolRoles;
}

/**
 * Yo‘ldagi `:schoolId` maktabiga amaldagi a’zolikni talab qiladi. `SessionGuard` dan keyin qo‘yiladi.
 * Begona va mavjud bo‘lmagan maktab uchun javob bir xil: maktab borligi oshkor bo‘lmaydi.
 */
@Injectable()
export class SchoolMemberGuard implements CanActivate {
  constructor(private readonly memberships: MembershipsService) {}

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
    request.membership = membership;
    return true;
  }
}

export const CurrentMembership = createParamDecorator(
  (_: unknown, context: ExecutionContext): SchoolRoles =>
    context.switchToHttp().getRequest<SchoolRequest>().membership,
);
