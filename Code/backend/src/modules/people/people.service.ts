import { Injectable } from '@nestjs/common';
import type { Person, Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class PeopleService {
  constructor(private readonly prisma: PrismaService) {}

  /** Chaqiruvchi tranzaksiyasi ichida yaratadi: shaxs hisobsiz qolib ketmaydi. */
  create(tx: Prisma.TransactionClient, fullName: string): Promise<Person> {
    return tx.person.create({ data: { fullName } });
  }

  rename(personId: string, fullName: string): Promise<Person> {
    return this.prisma.person.update({
      where: { id: personId },
      data: { fullName },
    });
  }
}
