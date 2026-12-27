import { Injectable } from '@nestjs/common';
import type { AcademicYear } from '../../../generated/prisma/client.js';
import { today } from '../../common/calendar.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const SEPTEMBER = 8;

/** `day` tushadigan o‘quv yili: 1-sentabrdan 31-avgustgacha, yozgi ta’til ham ichida. */
export function yearAround(day: Date) {
  const start =
    day.getUTCMonth() >= SEPTEMBER
      ? day.getUTCFullYear()
      : day.getUTCFullYear() - 1;
  return {
    name: `${start}/${start + 1}`,
    startsOn: new Date(Date.UTC(start, SEPTEMBER, 1)),
    endsOn: new Date(Date.UTC(start + 1, SEPTEMBER, 0)),
  };
}

@Injectable()
export class AcademicYearsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Bugungi o‘quv yili. Bazada hali bo‘lmasa standart sanalar bilan ochiladi. */
  async current(): Promise<AcademicYear> {
    const day = today();
    const args = {
      where: { startsOn: { lte: day }, endsOn: { gte: day } },
      orderBy: { startsOn: 'desc' as const },
    };
    const existing = await this.prisma.academicYear.findFirst(args);
    if (existing) return existing;
    await this.prisma.academicYear.createMany({
      data: yearAround(day),
      skipDuplicates: true,
    });
    return this.prisma.academicYear.findFirstOrThrow(args);
  }
}
