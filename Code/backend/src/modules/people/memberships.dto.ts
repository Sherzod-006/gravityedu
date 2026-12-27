import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ListQueryDto } from '../../common/pagination/pagination.js';
import { ASSIGNABLE_ROLES, type RoleCode } from './roles.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class MemberListQueryDto extends ListQueryDto {
  @IsIn(['staff', 'students'], { message: 'group: staff yoki students.' })
  group: 'staff' | 'students';

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Qidiruv matn bo‘lishi kerak.' })
  @MaxLength(100, { message: 'Qidiruv 100 ta belgidan oshmasin.' })
  search?: string;
}

export class AssignRoleDto {
  @Matches(/^\d{8}$/, { message: 'ID 8 ta raqamdan iborat.' })
  publicId: string;

  @IsIn(ASSIGNABLE_ROLES, { message: 'Rolni ro‘yxatdan tanlang.' })
  roleCode: RoleCode;
}
