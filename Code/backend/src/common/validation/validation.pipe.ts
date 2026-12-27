import { HttpStatus, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { AppException, type FieldErrors } from '../errors/app.exception.js';

/** Ichma-ich xatolarni `address.city` ko‘rinishidagi kalitlarga yoyadi. */
export function toFieldErrors(
  errors: ValidationError[],
  parent = '',
): FieldErrors {
  const result: FieldErrors = {};
  for (const error of errors) {
    const path = parent ? `${parent}.${error.property}` : error.property;
    if (error.constraints) {
      result[path] = Object.entries(error.constraints).map(([rule, message]) =>
        rule === 'whitelistValidation' ? 'Noma’lum maydon.' : message,
      );
    }
    Object.assign(result, toFieldErrors(error.children ?? [], path));
  }
  return result;
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) =>
      new AppException(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_FAILED',
        'Kiritilgan ma’lumotlarni tekshiring.',
        toFieldErrors(errors),
      ),
  });
}
