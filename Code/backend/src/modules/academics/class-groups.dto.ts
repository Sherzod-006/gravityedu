import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { ListQueryDto } from '../../common/pagination/pagination.js';

const text = (change: (value: string) => string) =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? change(value) : value,
  );

export class ClassGroupDto {
  @IsInt({ message: 'Darajani tanlang.' })
  @Min(1, { message: 'Daraja 1 dan 11 gacha.' })
  @Max(11, { message: 'Daraja 1 dan 11 gacha.' })
  grade: number;

  /** Faqat harfi: "7-A" yozilsa nom "7-7-A" bo‘lib qolardi. Kichik harf "a" bilan "A" bir sinf. */
  @text((value) => value.trim().toUpperCase())
  @Matches(/^\p{L}[\p{L}\p{N}‘’' -]{0,9}$/u, {
    message: 'Faqat harfini yozing: A, B yoki FIZIKA.',
  })
  name: string;

  @IsInt({ message: 'O‘rinlar sonini kiriting.' })
  @Min(1, { message: 'Kamida 1 ta o‘rin bo‘lsin.' })
  @Max(100, { message: 'Ko‘pi bilan 100 ta o‘rin.' })
  capacity: number;

  /** `null` — sinf rahbari hali yo‘q. */
  @ValidateIf(({ homeroomMembershipId }) => homeroomMembershipId !== null)
  @IsUUID(undefined, { message: 'O‘qituvchini ro‘yxatdan tanlang.' })
  homeroomMembershipId: string | null;
}

export class EnrollDto {
  @ArrayNotEmpty({ message: 'Kamida bitta o‘quvchini tanlang.' })
  @ArrayMaxSize(100, { message: 'Bir martada ko‘pi bilan 100 ta o‘quvchi.' })
  @ArrayUnique({ message: 'O‘quvchi takrorlangan.' })
  @IsUUID(undefined, { each: true, message: 'O‘quvchi noto‘g‘ri tanlangan.' })
  studentIds: string[];

  /** Sig‘imdan oshirishga alohida tasdiq. */
  @IsOptional()
  @IsBoolean({ message: 'Tasdiq true yoki false.' })
  overCapacity?: boolean;
}

export class CandidatesQueryDto extends ListQueryDto {
  @IsOptional()
  @text((value) => value.trim())
  @IsString({ message: 'Qidiruv matn bo‘lishi kerak.' })
  @MaxLength(100, { message: 'Qidiruv 100 ta belgidan oshmasin.' })
  search?: string;
}
