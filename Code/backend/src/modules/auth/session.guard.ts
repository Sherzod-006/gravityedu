import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import type { UserDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { readSessionToken } from './session-cookie.js';

export interface AuthenticatedRequest extends Request {
  user: UserDto;
}

/** Sessiyasi yo‘q so‘rovga 401 qaytaradi, borida `request.user` ni to‘ldiradi. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.auth.findUser(readSessionToken(request));
    if (!user) throw new UnauthorizedException();
    request.user = user;
    return true;
  }
}

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): UserDto =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
