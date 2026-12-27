import { Injectable } from '@nestjs/common';
import type { Person, Prisma } from '../../../generated/prisma/client.js';

@Injectable()
export class PeopleService {
  /** Chaqiruvchi tranzaksiyasi ichida yaratadi: shaxs hisobsiz qolib ketmaydi. */
  create(tx: Prisma.TransactionClient, fullName: string): Promise<Person> {
    return tx.person.create({ data: { fullName } });
  }
}
