import { Transform } from 'class-transformer';
import {
  IsBase64,
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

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

export class ProfileDto {
  @Transform(trim)
  @IsString({ message: 'Ism va familiyangizni kiriting.' })
  @IsNotEmpty({ message: 'Ism va familiyangizni kiriting.' })
  @MaxLength(200, { message: 'Ism va familiya 200 ta belgidan oshmasin.' })
  fullName: string;
}

export class RegisterDto extends ProfileDto {
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email manzilini to‘g‘ri kiriting.' })
  email: string;

  @IsString({ message: 'Parolni kiriting.' })
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat bo‘lsin.' })
  @MaxLength(128, { message: 'Parol 128 ta belgidan oshmasin.' })
  password: string;
}

export interface UserDto {
  personId: string;
  fullName: string;
  email: string;
  /** API ichidagi manzil. Rasm qo‘yilmagan bo‘lsa `null`. */
  photoUrl: string | null;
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
