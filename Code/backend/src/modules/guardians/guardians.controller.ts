import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Page } from '../../common/pagination/pagination.js';
import { ActivityService } from '../activity/activity.service.js';
import {
  DetailsDto,
  NewAccountDto,
  PhotoDto,
  ProfileDto,
  type UserDto,
} from '../auth/auth.dto.js';
import { type ChildProfile, ChildrenService } from './children.service.js';
import { CurrentUser, SessionGuard } from '../auth/session.guard.js';
import type { SchoolAccess } from '../people/memberships.service.js';
import {
  Allow,
  CurrentMembership,
  SchoolMemberGuard,
} from '../schools/school-member.guard.js';
import {
  type ChildLink,
  type GuardianDto,
  GuardianLinksService,
  type SchoolLink,
} from './guardian-links.service.js';
import {
  CreateChildDto,
  LinkDto,
  RejectDto,
  SchoolLinksQueryDto,
} from './guardians.dto.js';

// `me/guardians` yo‘lida farzand ko‘rsatilmaydi.
const OptionalUuid = new ParseUUIDPipe({ optional: true });

// Bitta odamda kam bo‘lgani uchun sahifalanmaydi.
interface FullList<T> {
  items: T[];
  nextCursor: null;
}

/** Ota-ona tomoni: "Farzandlarim". */
@Controller('me/children')
@UseGuards(SessionGuard)
export class MyChildrenController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@CurrentUser() user: UserDto): Promise<FullList<ChildLink>> {
    return {
      items: await this.links.listChildren(user.personId),
      nextCursor: null,
    };
  }

  @Post()
  async request(
    @CurrentUser() user: UserDto,
    @Body() body: LinkDto,
  ): Promise<FullList<ChildLink>> {
    const { opened } = await this.links.request(user.personId, body);
    // Kimga yuborilgani yozilmaydi: tarixda farzandning ismi ko‘rinib qolardi.
    if (opened) await this.activity.record(user.personId, 'GUARDIAN_REQUESTED');
    return this.list(user);
  }

  @Delete(':id')
  async end(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FullList<ChildLink>> {
    const { link, ended } = await this.links.endOwn(user.personId, id);
    if (ended) {
      await this.activity.record(user.personId, 'GUARDIAN_ENDED', {
        subjectId: link.status === 'ACTIVE' ? link.studentId : undefined,
      });
    }
    return this.list(user);
  }
}

/** Bitta farzand sahifasi. Har amal faol bog‘lanishni va (tahrirda) yoshni qayta tekshiradi. */
@Controller('me/children')
@UseGuards(SessionGuard)
export class ChildController {
  constructor(
    private readonly children: ChildrenService,
    private readonly activity: ActivityService,
  ) {}

  @Post('profiles')
  async create(
    @CurrentUser() { personId }: UserDto,
    @Body() body: CreateChildDto,
  ): Promise<ChildProfile> {
    const { id, studentId, created } = await this.children.create(
      personId,
      body,
    );
    if (created) {
      await this.activity.record(personId, 'CHILD_CREATED', {
        subjectId: studentId,
      });
    }
    return this.children.read(personId, id);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  read(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ChildProfile> {
    return this.children.read(personId, id);
  }

  @Patch(':id')
  async rename(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { fullName }: ProfileDto,
  ): Promise<ChildProfile> {
    const subjectId = await this.children.rename(personId, id, fullName);
    await this.recordChange(personId, subjectId, ['fullName']);
    return this.children.read(personId, id);
  }

  @Put(':id/details')
  async saveDetails(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { birthDate, phone, region, district, address }: DetailsDto,
  ): Promise<ChildProfile> {
    const { studentId, changed } = await this.children.saveDetails(
      personId,
      id,
      { birthDate, phone, region, district, address },
    );
    await this.recordChange(personId, studentId, changed);
    return this.children.read(personId, id);
  }

  @Put(':id/photo')
  async savePhoto(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { photo }: PhotoDto,
  ): Promise<ChildProfile> {
    const subjectId = await this.children.savePhoto(personId, id, photo);
    await this.recordChange(personId, subjectId, ['photo']);
    return this.children.read(personId, id);
  }

  @Delete(':id/photo')
  async removePhoto(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ChildProfile> {
    const subjectId = await this.children.removePhoto(personId, id);
    await this.recordChange(personId, subjectId, ['photo']);
    return this.children.read(personId, id);
  }

  @Get(':id/photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  async photo(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Res() response: Response,
  ): Promise<void> {
    response
      .type('image/jpeg')
      .send(await this.children.readPhoto(personId, id));
  }

  /** Hisobni farzandga topshirish: unga email va parol ochiladi. */
  @Post(':id/account')
  async handOver(
    @CurrentUser() { personId }: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: NewAccountDto,
  ): Promise<ChildProfile> {
    const subjectId = await this.children.handOver(personId, id, body);
    await this.activity.record(personId, 'CHILD_ACCOUNT_OPENED', { subjectId });
    return this.children.read(personId, id);
  }

  private async recordChange(
    personId: string,
    subjectId: string | null,
    details: string[],
  ): Promise<void> {
    if (!subjectId || details.length === 0) return;
    await this.activity.record(personId, 'CHILD_CHANGED', {
      details,
      subjectId,
    });
  }
}

/** Farzand tomoni: "Ota-onam". Hisobi yo‘q farzand o‘rniga ota-onasi ikkinchi yo‘l bilan ishlaydi. */
@Controller(['me/guardians', 'me/children/:childId/guardians'])
@UseGuards(SessionGuard)
export class MyGuardiansController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly children: ChildrenService,
    private readonly activity: ActivityService,
  ) {}

  private studentOf(user: UserDto, childId?: string): Promise<string> | string {
    return childId
      ? this.children.actFor(user.personId, childId)
      : user.personId;
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(
    @CurrentUser() user: UserDto,
    @Param('childId', OptionalUuid) childId?: string,
  ): Promise<FullList<GuardianDto>> {
    const studentId = await this.studentOf(user, childId);
    return {
      items: await this.links.listGuardians(studentId),
      nextCursor: null,
    };
  }

  /** Qo‘shishdan oldin tekshirish uchun: faqat qisqa ism. */
  @Get('candidates/:publicId')
  @Header('Cache-Control', 'no-store')
  async candidate(
    @CurrentUser() user: UserDto,
    @Param('publicId') publicId: string,
    @Param('childId', OptionalUuid) childId?: string,
  ): Promise<{ publicId: string; shortName: string }> {
    const studentId = await this.studentOf(user, childId);
    return this.links.candidate(studentId, publicId);
  }

  @Post()
  async add(
    @CurrentUser() user: UserDto,
    @Body() body: LinkDto,
    @Param('childId', OptionalUuid) childId?: string,
  ): Promise<FullList<GuardianDto>> {
    const studentId = await this.studentOf(user, childId);
    const { guardianId, opened } = await this.links.add(studentId, body);
    if (opened) {
      await this.activity.record(user.personId, 'GUARDIAN_ADDED', {
        subjectId: guardianId,
      });
    }
    return this.list(user, childId);
  }

  @Post(':id/accept')
  @HttpCode(200)
  async accept(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('childId', OptionalUuid) childId?: string,
  ): Promise<FullList<GuardianDto>> {
    const studentId = await this.studentOf(user, childId);
    const { guardianId, changed } = await this.links.accept(studentId, id);
    if (changed) {
      await this.activity.record(user.personId, 'GUARDIAN_ACCEPTED', {
        subjectId: guardianId,
      });
    }
    return this.list(user, childId);
  }

  @Post(':id/reject')
  @HttpCode(200)
  async reject(
    @CurrentUser() user: UserDto,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { reason }: RejectDto,
    @Param('childId', OptionalUuid) childId?: string,
  ): Promise<FullList<GuardianDto>> {
    const studentId = await this.studentOf(user, childId);
    const { guardianId, changed } = await this.links.reject(
      studentId,
      id,
      reason,
    );
    if (changed) {
      await this.activity.record(user.personId, 'GUARDIAN_REJECTED', {
        subjectId: guardianId,
      });
    }
    return this.list(user, childId);
  }
}

/** Maktab tomoni: ko‘rish va uzish alohida huquq, ikkalasi ham rolning sinflar doirasida. */
@Controller('schools/:schoolId/guardian-links')
@UseGuards(SessionGuard, SchoolMemberGuard)
@Allow('GUARDIANS_MANAGE')
export class SchoolGuardiansController {
  constructor(
    private readonly links: GuardianLinksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @Allow('GUARDIANS_VIEW')
  list(
    @CurrentUser() { personId }: UserDto,
    @CurrentMembership() { school, roleIds, access }: SchoolAccess,
    @Query() query: SchoolLinksQueryDto,
  ): Promise<Page<SchoolLink>> {
    return this.links.listForSchool(
      school.id,
      { personId, roleIds, access },
      query,
    );
  }

  @Delete(':id')
  async end(
    @CurrentUser() user: UserDto,
    @CurrentMembership() { school, access }: SchoolAccess,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; status: 'ENDED' }> {
    const { link, ended } = await this.links.endForSchool(
      school.id,
      id,
      access,
    );
    if (ended) {
      await this.activity.record(user.personId, 'GUARDIAN_ENDED', {
        subjectId: link.guardianId,
        schoolId: school.id,
      });
    }
    return { id, status: 'ENDED' };
  }
}
