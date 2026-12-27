import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import {
  type ListQueryDto,
  type Page,
  pageArgs,
  toPage,
} from '../../common/pagination/pagination.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PresenceService } from '../attendance/presence.service.js';

export type ActivityAction =
  | 'SIGNED_UP'
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'NAME_CHANGED'
  | 'DETAILS_CHANGED'
  | 'PHOTO_CHANGED'
  | 'PHOTO_REMOVED'
  | 'EMAIL_CHANGED'
  | 'PASSWORD_CHANGED'
  | 'SESSIONS_CLOSED'
  | 'ROLE_ASSIGNED'
  | 'ROLE_ENDED'
  | 'GUARDIAN_REQUESTED'
  | 'GUARDIAN_ACCEPTED'
  | 'GUARDIAN_REJECTED'
  | 'GUARDIAN_ADDED'
  | 'GUARDIAN_ENDED'
  | 'CHILD_CREATED'
  | 'CHILD_CHANGED'
  | 'CHILD_ACCOUNT_OPENED'
  | 'CLASS_CREATED'
  | 'CLASS_CHANGED'
  | 'CLASS_DELETED'
  | 'STUDENT_ENROLLED'
  | 'STUDENT_WITHDRAWN'
  | 'ROLE_CREATED'
  | 'ROLE_CHANGED'
  | 'ROLE_DELETED';

export interface ActivityDto {
  id: string;
  occurredAt: string;
  action: ActivityAction;
  details: string[];
  subjectName: string | null;
  /** `null` — kartasi yo‘q, joyi noma’lum. */
  atSchool: boolean | null;
}

/** Saytdagi amallar tarixi. Yozuv o‘zgartirilmaydi va qiymatlarning o‘zi saqlanmaydi. */
@Injectable()
export class ActivityService {
  private readonly logger = new Logger(ActivityService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly presence: PresenceService,
  ) {}

  /** Amal bajarilgach chaqiriladi. Tarix yozilmasa ham bajarilgan amal xatoga aylanmaydi. */
  async record(
    personId: string,
    action: ActivityAction,
    extra: { details?: string[]; subjectId?: string; schoolId?: string } = {},
  ): Promise<void> {
    try {
      const where = await this.presence.whereabouts(personId);
      await this.prisma.activityEvent.create({
        data: {
          personId,
          action,
          ...extra,
          atSchool: where?.present ?? null,
          placeSchoolId: where?.school?.id ?? null,
        },
      });
    } catch (error) {
      this.logger.error(`Faoliyat yozilmadi: ${action}`, error);
    }
  }

  /** Shaxsning o‘zi uchun: hamma amallari. */
  listOwn(personId: string, query: ListQueryDto): Promise<Page<ActivityDto>> {
    return this.list({ personId }, query);
  }

  /**
   * Maktab rahbariyati uchun: faqat odam shu maktabga qo‘shilgan kundan beri.
   * Boshqa maktab ishlari va u boshqa qaysi maktabda bo‘lgani ko‘rinmaydi.
   */
  async listForSchool(
    schoolId: string,
    personId: string,
    query: ListQueryDto,
  ): Promise<Page<ActivityDto>> {
    const first = await this.prisma.schoolMembership.findFirstOrThrow({
      where: { schoolId, personId, status: { not: 'PENDING' } },
      orderBy: { startsOn: 'asc' },
    });
    // `startsOn` — Toshkent kuni, UTC yarim tun bilan saqlanadi.
    const since = new Date(first.startsOn.getTime() - 5 * 3_600_000);
    return this.list(
      {
        personId,
        createdAt: { gte: since },
        OR: [{ schoolId: null }, { schoolId }],
      },
      query,
      schoolId,
    );
  }

  private async list(
    where: Prisma.ActivityEventWhereInput,
    query: ListQueryDto,
    viewerSchoolId?: string,
  ): Promise<Page<ActivityDto>> {
    const events = await this.prisma.activityEvent.findMany({
      where,
      include: { subject: { select: { fullName: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...pageArgs(query),
    });
    const page = toPage(events, query.limit);
    return {
      ...page,
      items: page.items.map((event) => ({
        id: event.id,
        occurredAt: event.createdAt.toISOString(),
        action: event.action as ActivityAction,
        details: event.details,
        subjectName: event.subject?.fullName ?? null,
        atSchool:
          event.atSchool && viewerSchoolId
            ? event.placeSchoolId === viewerSchoolId
            : event.atSchool,
      })),
    };
  }
}
