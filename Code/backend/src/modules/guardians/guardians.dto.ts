import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { IsBirthDate, IsFullName } from '../auth/auth.dto.js';
import { ListQueryDto } from '../../common/pagination/pagination.js';

export const RELATIONSHIPS = ['FATHER', 'MOTHER', 'GUARDIAN'] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** `publicId` — ota-ona yuborganda farzandniki, farzand yuborganda ota-onaniki. */
export class LinkDto {
  @Matches(/^\d{8}$/, { message: 'ID 8 ta raqamdan iborat.' })
  publicId: string;

  @IsIn(RELATIONSHIPS, { message: 'Ota, ona yoki vasiyni tanlang.' })
  relationship: Relationship;
}

export class CreateChildDto {
  @IsFullName()
  fullName: string;

  @IsBirthDate()
  birthDate: string;

  @IsIn(RELATIONSHIPS, { message: 'Ota, ona yoki vasiyni tanlang.' })
  relationship: Relationship;
}

export class RejectDto {
  @Transform(trim)
  @IsString({ message: 'Sababini yozing.' })
  @Length(3, 500, { message: 'Sabab 3–500 ta belgidan iborat bo‘lsin.' })
  reason: string;
}

export class SchoolLinksQueryDto extends ListQueryDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Qidiruv matn bo‘lishi kerak.' })
  @MaxLength(100, { message: 'Qidiruv 100 ta belgidan oshmasin.' })
  search?: string;
}
