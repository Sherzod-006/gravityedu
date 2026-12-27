import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class PassageDto {
  /** Kartadagi kod. Jismoniy karta kelguncha bu shaxsning 8 xonali ID raqami. */
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/\s/g, '') : value,
  )
  @Matches(/^\d{8}$/, { message: 'Karta raqami 8 ta raqamdan iborat.' })
  code: string;
}
