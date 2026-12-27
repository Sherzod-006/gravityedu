import { HttpStatus, Injectable } from '@nestjs/common';
import { startOfToday, today } from '../../common/calendar.js';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  effective,
  type Member,
  MembershipsService,
} from '../people/memberships.service.js';
import { CARD_ROLES, type RoleCode } from '../people/roles.js';

// Karta o‘qigich bitta tegishda kodni ikki marta yuborishi mumkin.
const REPEAT_MS = 5000;

export interface Presence {
  present: boolean;
  /** Bugungi oxirgi o‘tish vaqti. */
  changedAt: string | null;
}

/** Kartasi ishlaydigan maktablar bo‘yicha: `school` — hozir turgan maktabi. */
export interface Whereabouts extends Presence {
  school: { id: string; name: string } | null;
}

export interface Passage {
  person: Member;
  direction: 'IN' | 'OUT';
  occurredAt: string;
}

/** Turniket bo‘yicha bir kun. Bu dars davomati emas. */
export interface GateDay {
  date: string;
  /** Birinchi kirish. */
  arrivedAt: string | null;
  /** Oxirgi chiqish. Hali ichkarida bo‘lsa yoki chiqish belgilanmasa `null`. */
  leftAt: string | null;
}

const DAY_MS = 86_400_000;

export interface PresentCounts {
  students: { present: number; total: number };
  teachers: { present: number; total: number };
  otherStaff: { present: number; total: number };
}

const holdsCard = (roles: readonly RoleCode[]) =>
  roles.some((role) => CARD_ROLES.includes(role));

/** Kim hozir maktabda. Har kuni yarim tunda hamma "maktabda emas" bo‘ladi. */
@Injectable()
export class PresenceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly memberships: MembershipsService,
  ) {}

  /** Karta tegizildi: tashqaridagi kiradi, ichkaridagi chiqadi. Tez takror yangi yozuv ochmaydi. */
  async pass(schoolId: string, code: string): Promise<Passage> {
    const person = await this.memberships.findPerson(schoolId, code);
    if (!holdsCard(person.roles.map(({ roleCode }) => roleCode))) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        'CARD_NOT_ACCEPTED',
        'Bu karta shu maktabda ishlamaydi.',
      );
    }
    return this.prisma.$transaction(async (tx) => {
      // Ikki o‘qigichdan bir vaqtda kelgan so‘rov navbatda turadi.
      await tx.$queryRaw`SELECT 1 FROM "Person" WHERE "id" = ${person.id}::uuid FOR UPDATE`;
      const now = new Date();
      const last = await tx.gatePassage.findFirst({
        where: {
          personId: person.id,
          schoolId,
          occurredAt: { gte: startOfToday(now) },
        },
        orderBy: { occurredAt: 'desc' },
      });
      const repeated =
        last && now.getTime() - last.occurredAt.getTime() < REPEAT_MS;
      const { direction, occurredAt } = repeated
        ? last
        : await tx.gatePassage.create({
            data: {
              personId: person.id,
              schoolId,
              direction: last?.direction === 'IN' ? 'OUT' : 'IN',
              occurredAt: now,
            },
          });
      return { person, direction, occurredAt: occurredAt.toISOString() };
    });
  }

  /** Shaxslarning bugungi holati. Ro‘yxatda yo‘q odam bugun o‘tmagan. */
  async statusOf(
    schoolId: string,
    personIds: string[],
  ): Promise<Map<string, Presence>> {
    const passages = await this.prisma.gatePassage.findMany({
      where: {
        schoolId,
        personId: { in: personIds },
        occurredAt: { gte: startOfToday() },
      },
      orderBy: { occurredAt: 'asc' },
    });
    return new Map(
      passages.map(({ personId, direction, occurredAt }) => [
        personId,
        { present: direction === 'IN', changedAt: occurredAt.toISOString() },
      ]),
    );
  }

  /** Shaxs hozir qaysidir maktabidami. Hech qayerda kartasi bo‘lmasa `null`. */
  async whereabouts(personId: string): Promise<Whereabouts | null> {
    const schools = (await this.memberships.listSchools(personId)).filter(
      ({ roles }) => holdsCard(roles),
    );
    if (schools.length === 0) return null;
    // Bugungi oxirgi o‘tish hal qiladi: bir odam bir vaqtda ikki maktabda bo‘lmaydi.
    const last = await this.prisma.gatePassage.findFirst({
      where: {
        personId,
        schoolId: { in: schools.map(({ school }) => school.id) },
        occurredAt: { gte: startOfToday() },
      },
      orderBy: { occurredAt: 'desc' },
      include: { school: { select: { id: true, name: true } } },
    });
    const present = last?.direction === 'IN';
    return {
      present,
      changedAt: last?.occurredAt.toISOString() ?? null,
      school: present ? last.school : null,
    };
  }

  /** Shaxsning bugungi hamma o‘tishlari, vaqt tartibida. */
  async passagesToday(personId: string): Promise<Omit<Passage, 'person'>[]> {
    const passages = await this.prisma.gatePassage.findMany({
      where: { personId, occurredAt: { gte: startOfToday() } },
      orderBy: { occurredAt: 'asc' },
    });
    return passages.map(({ direction, occurredAt }) => ({
      direction,
      occurredAt: occurredAt.toISOString(),
    }));
  }

  /** Shaxs o‘tgan kunlar, eng yangisi birinchi. O‘tmagan kun ro‘yxatda yo‘q: u dam olish kuni bo‘lishi mumkin. */
  async recentDays(personId: string, days: number): Promise<GateDay[]> {
    const passages = await this.prisma.gatePassage.findMany({
      where: {
        personId,
        occurredAt: {
          gte: new Date(startOfToday().getTime() - (days - 1) * DAY_MS),
        },
      },
      orderBy: { occurredAt: 'asc' },
    });
    const byDate = new Map<string, GateDay>();
    for (const { direction, occurredAt } of passages) {
      const date = today(occurredAt).toISOString().slice(0, 10);
      const day = byDate.get(date) ?? { date, arrivedAt: null, leftAt: null };
      const time = occurredAt.toISOString();
      if (direction === 'IN') day.arrivedAt ??= time;
      day.leftAt = direction === 'OUT' ? time : null;
      byDate.set(date, day);
    }
    return [...byDate.values()].reverse();
  }

  /** Bitta a’zoning shu maktabdagi holati. Karta berilmaydigan rolda `null`. */
  async ofMember(
    schoolId: string,
    personId: string,
    roles: readonly RoleCode[],
  ): Promise<Presence | null> {
    if (!holdsCard(roles)) return null;
    const status = await this.statusOf(schoolId, [personId]);
    return status.get(personId) ?? { present: false, changedAt: null };
  }

  /** Bir nechta roli bor odam bir marta sanaladi: avval o‘qituvchi, keyin xodim, keyin o‘quvchi. */
  async counts(schoolId: string): Promise<PresentCounts> {
    const memberships = await this.prisma.schoolMembership.findMany({
      where: { schoolId, roleCode: { in: [...CARD_ROLES] }, ...effective() },
      select: { personId: true, roleCode: true },
    });
    const roles = new Map<string, string[]>();
    for (const { personId, roleCode } of memberships) {
      roles.set(personId, [...(roles.get(personId) ?? []), roleCode]);
    }
    const status = await this.statusOf(schoolId, [...roles.keys()]);
    const counts: PresentCounts = {
      students: { present: 0, total: 0 },
      teachers: { present: 0, total: 0 },
      otherStaff: { present: 0, total: 0 },
    };
    for (const [personId, held] of roles) {
      const group = held.includes('TEACHER')
        ? counts.teachers
        : held.some((role) => role !== 'STUDENT')
          ? counts.otherStaff
          : counts.students;
      group.total += 1;
      if (status.get(personId)?.present) group.present += 1;
    }
    return counts;
  }
}
