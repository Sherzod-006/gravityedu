import { ConflictException, HttpException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { AppException } from './app.exception.js';
import { toErrorResponse } from './to-error-response.js';

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('ichki', {
    code,
    clientVersion: 'test',
  });

describe('toErrorResponse', () => {
  it('biznes xatosini o‘zgartirmaydi', () => {
    const error = new AppException(
      409,
      'APPLICATION_WINDOW_CLOSED',
      'Muddat tugagan.',
    );
    expect(toErrorResponse(error)).toEqual({
      status: 409,
      body: {
        code: 'APPLICATION_WINDOW_CLOSED',
        message: 'Muddat tugagan.',
        fieldErrors: {},
      },
    });
  });

  it.each([
    ['P2002', 409, 'ALREADY_EXISTS'],
    ['P2003', 409, 'RELATION_CONFLICT'],
    ['P2025', 404, 'NOT_FOUND'],
    ['P9999', 500, 'INTERNAL_ERROR'],
  ])('Prisma %s → %i %s', (prismaCode, status, code) => {
    const result = toErrorResponse(prismaError(prismaCode));
    expect(result.status).toBe(status);
    expect(result.body.code).toBe(code);
    expect(result.body.message).not.toContain('ichki');
  });

  it('HTTP va noma’lum xatolar', () => {
    expect(toErrorResponse(new ConflictException()).body.code).toBe('CONFLICT');
    expect(toErrorResponse(new HttpException('x', 418)).status).toBe(418);
    expect(toErrorResponse('matn').status).toBe(500);
  });
});
