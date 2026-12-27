import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Page } from '../../common/pagination/pagination.js';
import { SessionGuard } from '../auth/session.guard.js';
import {
  AssignRoleDto,
  MemberListQueryDto,
} from '../people/memberships.dto.js';
import {
  type Member,
  MembershipsService,
} from '../people/memberships.service.js';
import { PhotosService } from '../people/photos.service.js';
import { AllowRoles, SchoolMemberGuard } from './school-member.guard.js';

/** Maktab odamlari. Direktor ko‘radi, rolni faqat maktab administratori beradi va bekor qiladi. */
@Controller('schools/:schoolId')
@UseGuards(SessionGuard, SchoolMemberGuard)
@AllowRoles('SCHOOL_ADMIN')
export class MembersController {
  constructor(
    private readonly memberships: MembershipsService,
    private readonly photos: PhotosService,
  ) {}

  @Get('members')
  @Header('Cache-Control', 'no-store')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  list(
    @Param('schoolId') schoolId: string,
    @Query() query: MemberListQueryDto,
  ): Promise<Page<Member>> {
    return this.memberships.listMembers(schoolId, query);
  }

  /** Rol berishdan oldin tekshirish uchun: ism, rasm va shu maktabdagi rollar. */
  @Get('people/:publicId')
  @Header('Cache-Control', 'no-store')
  person(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
  ): Promise<Member> {
    return this.memberships.findPerson(schoolId, publicId);
  }

  @Get('people/:publicId/photo')
  @Header('Cache-Control', 'private, no-cache')
  @Header('X-Content-Type-Options', 'nosniff')
  @AllowRoles('SCHOOL_ADMIN', 'DIRECTOR')
  async photo(
    @Param('schoolId') schoolId: string,
    @Param('publicId') publicId: string,
    @Res() response: Response,
  ): Promise<void> {
    const { id } = await this.memberships.findPerson(schoolId, publicId);
    response.type('image/jpeg').send(await this.photos.read(id));
  }

  @Post('memberships')
  assign(
    @Param('schoolId') schoolId: string,
    @Body() { publicId, roleCode }: AssignRoleDto,
  ): Promise<Member> {
    return this.memberships.assign(schoolId, publicId, roleCode);
  }

  @Delete('memberships/:id')
  async end(
    @Param('schoolId') schoolId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ id: string; status: 'ENDED' }> {
    await this.memberships.end(schoolId, id);
    return { id, status: 'ENDED' };
  }
}
