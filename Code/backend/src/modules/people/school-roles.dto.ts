import { Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { type Permission, PERMISSIONS } from './permissions.js';

const GRADE = 'Sinflar doirasi 1 dan 11 gacha.';

export class SchoolRoleDto {
  /** Tizim rolida `null`: uning nomi o‘zgarmaydi. */
  @ValidateIf(({ name }) => name !== null)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value,
  )
  @Matches(/^(?=.*\p{L}).{2,60}$/u, {
    message: 'Rol nomi 2–60 ta belgidan iborat bo‘lsin.',
  })
  name: string | null;

  @ArrayNotEmpty({ message: 'Rol kimga bo‘ysunishini tanlang.' })
  @ArrayUnique({ message: 'Rol takrorlangan.' })
  @IsUUID(undefined, { each: true, message: 'Rol noto‘g‘ri tanlangan.' })
  superiorIds: string[];

  /** Ikkalasi `null` — butun maktab. */
  @ValidateIf(({ gradeFrom }) => gradeFrom !== null)
  @IsInt({ message: GRADE })
  @Min(1, { message: GRADE })
  @Max(11, { message: GRADE })
  gradeFrom: number | null;

  @ValidateIf(({ gradeTo }) => gradeTo !== null)
  @IsInt({ message: GRADE })
  @Min(1, { message: GRADE })
  @Max(11, { message: GRADE })
  gradeTo: number | null;

  @IsArray({ message: 'Huquqlarni tanlang.' })
  @IsIn(PERMISSIONS, { each: true, message: 'Bunday huquq yo‘q.' })
  permissions: Permission[];
}
