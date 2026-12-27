import { HttpException, HttpStatus } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { AppException, type ErrorBody } from './app.exception.js';

const HTTP_ERRORS: Record<number, [code: string, message: string]> = {
  400: ['BAD_REQUEST', 'So‘rov noto‘g‘ri.'],
  401: ['UNAUTHENTICATED', 'Avval tizimga kiring.'],
  403: ['FORBIDDEN', 'Bu amal uchun ruxsat yo‘q.'],
  404: ['NOT_FOUND', 'Ma’lumot topilmadi.'],
  409: ['CONFLICT', 'Amal joriy holatga to‘g‘ri kelmaydi.'],
  413: ['PAYLOAD_TOO_LARGE', 'Yuborilgan ma’lumot hajmi juda katta.'],
};

const PRISMA_ERRORS: Record<
  string,
  [status: HttpStatus, code: string, message: string]
> = {
  P2002: [409, 'ALREADY_EXISTS', 'Bunday yozuv allaqachon mavjud.'],
  P2003: [409, 'RELATION_CONFLICT', 'Bog‘langan yozuv bunga yo‘l qo‘ymaydi.'],
  P2025: [404, 'NOT_FOUND', 'Ma’lumot topilmadi.'],
};

export interface ErrorResponse {
  status: number;
  body: ErrorBody;
}

function build(status: number, code: string, message: string): ErrorResponse {
  return { status, body: { code, message, fieldErrors: {} } };
}

/** Har qanday xatoni yagona shaklga keltiradi. Ichki tafsilot klientga chiqmaydi. */
export function toErrorResponse(error: unknown): ErrorResponse {
  if (error instanceof AppException) {
    const { code, message, fieldErrors } = error;
    return { status: error.getStatus(), body: { code, message, fieldErrors } };
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const known = PRISMA_ERRORS[error.code];
    if (known) return build(...known);
  }
  if (error instanceof HttpException) {
    const status = error.getStatus();
    const known = HTTP_ERRORS[status];
    if (known) return build(status, ...known);
    if (status < 500) {
      return build(status, 'REQUEST_FAILED', 'So‘rov bajarilmadi.');
    }
  }
  return build(
    500,
    'INTERNAL_ERROR',
    'Kutilmagan xato yuz berdi. Keyinroq urinib ko‘ring.',
  );
}
