import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsBase64,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateBy,
  ValidateIf,
} from 'class-validator';
import { today } from '../../common/calendar.js';
import { REGIONS } from '../people/regions.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class LoginDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email manzilini to‘g‘ri kiriting.' })
  email: string;

  @IsString({ message: 'Parolni kiriting.' })
  @IsNotEmpty({ message: 'Parolni kiriting.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  password: string;
}

export const IsFullName = () =>
  applyDecorators(
    Transform(trim),
    IsString({ message: 'Ism va familiyani kiriting.' }),
    IsNotEmpty({ message: 'Ism va familiyani kiriting.' }),
    MaxLength(200, { message: 'Ism va familiya 200 ta belgidan oshmasin.' }),
  );

export class ProfileDto {
  @IsFullName()
  fullName: string;
}

export class NewAccountDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email manzilini to‘g‘ri kiriting.' })
  email: string;

  @IsString({ message: 'Parolni kiriting.' })
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat bo‘lsin.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  password: string;
}

export class RegisterDto extends NewAccountDto {
  @IsFullName()
  fullName: string;
}

export interface UserDto {
  personId: string;
  /** Odamga ko‘rinadigan 8 xonali ID. */
  publicId: string;
  fullName: string;
  email: string;
  /** API ichidagi manzil. Rasm qo‘yilmagan bo‘lsa `null`. */
  photoUrl: string | null;
  /** `YYYY-MM-DD` */
  birthDate: string | null;
  phone: string | null;
  region: string | null;
  district: string | null;
  address: string | null;
}

export interface SessionDto {
  user: UserDto | null;
}

export class ChangePasswordDto {
  @IsString({ message: 'Hozirgi parolni kiriting.' })
  @IsNotEmpty({ message: 'Hozirgi parolni kiriting.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  currentPassword: string;

  @IsString({ message: 'Yangi parolni kiriting.' })
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat bo‘lsin.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  newPassword: string;
}

export class ChangeEmailDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email manzilini to‘g‘ri kiriting.' })
  email: string;

  @IsString({ message: 'Hozirgi parolni kiriting.' })
  @IsNotEmpty({ message: 'Hozirgi parolni kiriting.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  currentPassword: string;
}

export interface DeviceSessionDto {
  id: string;
  createdAt: Date;
  current: boolean;
}

export class PhotoDto {
  /** Base64 dagi JPEG: 90 000 belgi — taxminan 67 KB. */
  @IsBase64({}, { message: 'Rasmni qayta tanlang.' })
  @MaxLength(90_000, { message: 'Rasm hajmi katta.' })
  photo: string;
}

const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || null : value;

/** Bo‘sh qoldirsa bo‘ladigan maydon: `null` qiymatni tozalaydi, maydonning o‘zi so‘rovda bo‘lishi shart. */
const Clearable = () => ValidateIf((_, value) => value !== null);

function isBirthDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    value >= '1900-01-01' &&
    date <= today()
  );
}

export const IsBirthDate = () =>
  ValidateBy(
    { name: 'isBirthDate', validator: { validate: isBirthDate } },
    { message: 'Tug‘ilgan sanani to‘g‘ri kiriting.' },
  );

/** Shaxsiy ma’lumotlar to‘liq almashtiriladi. */
export class DetailsDto {
  @Transform(emptyToNull)
  @Clearable()
  @IsBirthDate()
  birthDate: string | null;

  @Transform(emptyToNull)
  @Clearable()
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'Telefon raqamini to‘liq kiriting, masalan +998901234567.',
  })
  phone: string | null;

  @Transform(emptyToNull)
  @Clearable()
  @IsIn(REGIONS, { message: 'Hududni ro‘yxatdan tanlang.' })
  region: string | null;

  @Transform(emptyToNull)
  @Clearable()
  @IsString({ message: 'Tuman yoki shaharni kiriting.' })
  @MaxLength(100, { message: 'Tuman yoki shahar 100 ta belgidan oshmasin.' })
  district: string | null;

  @Transform(emptyToNull)
  @Clearable()
  @IsString({ message: 'Manzilni kiriting.' })
  @MaxLength(300, { message: 'Manzil 300 ta belgidan oshmasin.' })
  address: string | null;
}
