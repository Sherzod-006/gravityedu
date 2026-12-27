import { Injectable } from '@nestjs/common';
import type { Person, Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

export type PersonDetails = Record<
  'birthDate' | 'phone' | 'region' | 'district' | 'address',
  string | null
>;

@Injectable()
export class PeopleService {
  constructor(private readonly prisma: PrismaService) {}

  /** Chaqiruvchi tranzaksiyasi ichida yaratadi: shaxs hisobsiz yoki ota-onasiz qolib ketmaydi. */
  create(
    tx: Prisma.TransactionClient,
    fullName: string,
    birthDate?: string,
  ): Promise<Person> {
    return tx.person.create({
      data: { fullName, birthDate: birthDate && new Date(birthDate) },
    });
  }

  /** `birthDate` — `YYYY-MM-DD`. `null` maydonni tozalaydi. */
  async updateDetails(
    personId: string,
    { birthDate, ...details }: PersonDetails,
  ): Promise<void> {
    await this.prisma.person.update({
      where: { id: personId },
      data: { ...details, birthDate: birthDate && new Date(birthDate) },
    });
  }

  rename(personId: string, fullName: string): Promise<Person> {
    return this.prisma.person.update({
      where: { id: personId },
      data: { fullName },
    });
  }
}
