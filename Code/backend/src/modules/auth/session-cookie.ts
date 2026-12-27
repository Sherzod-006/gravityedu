import type { CookieOptions, Request, Response } from 'express';
import { SESSION_TTL_MS } from './auth.service.js';

const NAME = 'gravityedu_session';

const options = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

export function readSessionToken(request: Request): string | undefined {
  return request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${NAME}=`))
    ?.slice(NAME.length + 1);
}

export function setSessionToken(response: Response, token: string): void {
  response.cookie(NAME, token, { ...options(), maxAge: SESSION_TTL_MS });
}

export function clearSessionToken(response: Response): void {
  response.clearCookie(NAME, options());
}
