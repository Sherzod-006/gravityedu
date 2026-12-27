import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ListQueryDto } from '../../common/pagination/pagination.js';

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

  /** Maktab rolining yozuvi (`GET /schools/:id/roles`). */
  @ValidateIf(({ roleCode }) => roleCode === undefined)
  @IsUUID(undefined, { message: 'Rolni ro‘yxatdan tanlang.' })
  roleId: string;

  /** O‘quvchi qo‘shadigan odamga rollar ro‘yxati kerak emas: `roleId` o‘rniga shu yuboriladi. */
  @IsOptional()
  @IsIn(['STUDENT'], { message: 'Rolni ro‘yxatdan tanlang.' })
  roleCode?: 'STUDENT';
}
