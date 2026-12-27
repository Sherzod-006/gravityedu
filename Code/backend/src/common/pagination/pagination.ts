import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export const MAX_PAGE_SIZE = 100;

export class ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit butun son bo‘lishi kerak.' })
  @Min(1, { message: 'limit kamida 1 bo‘lishi kerak.' })
  @Max(MAX_PAGE_SIZE, { message: `limit ko‘pi bilan ${MAX_PAGE_SIZE}.` })
  limit: number = 20;

  @IsOptional()
  @IsUUID(undefined, { message: 'cursor noto‘g‘ri.' })
  cursor?: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

/**
 * Prisma `findMany` uchun argumentlar. Keyingi sahifa borligini bilish uchun
 * bitta ortiq yozuv olinadi. `orderBy` oxirida `id` bo‘lishi shart.
 */
export function pageArgs({ limit, cursor }: ListQueryDto) {
  return {
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  };
}

export function toPage<T extends { id: string }>(
  rows: T[],
  limit: number,
): Page<T> {
  const items = rows.slice(0, limit);
  return {
    items,
    nextCursor: rows.length > limit ? (items.at(-1)?.id ?? null) : null,
  };
}
