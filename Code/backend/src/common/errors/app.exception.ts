import { HttpException, HttpStatus } from '@nestjs/common';

export type FieldErrors = Record<string, string[]>;

export interface ErrorBody {
  code: string;
  message: string;
  fieldErrors: FieldErrors;
}

/** Biznes xatosi: `code` klient uchun barqaror, `message` foydalanuvchiga ko‘rsatiladi. */
export class AppException extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: string,
    message: string,
    readonly fieldErrors: FieldErrors = {},
  ) {
    super({ code, message, fieldErrors } satisfies ErrorBody, status);
  }
}
