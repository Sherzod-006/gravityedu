import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { AppException } from '../../common/errors/app.exception.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);

/** Manzilda versiya bor: rasm almashsa brauzer yangisini oladi. */
export const photoUrl = (photo: { updatedAt: Date } | null): string | null =>
  photo && `/me/photo?v=${photo.updatedAt.getTime()}`;

/** Maktab xodimlari ko‘radigan manzil: a’zolik va rol har so‘rovda tekshiriladi. */
export const memberPhotoUrl = (
  schoolId: string,
  publicId: string,
  photo: { updatedAt: Date } | null,
): string | null =>
  photo &&
  `/schools/${schoolId}/people/${publicId}/photo?v=${photo.updatedAt.getTime()}`;

@Injectable()
export class PhotosService {
  constructor(private readonly prisma: PrismaService) {}

  /** `base64` — JPEG. Avvalgi rasm almashtiriladi, manzili qaytadi. */
  async save(personId: string, base64: string): Promise<string | null> {
    const data = Buffer.from(base64, 'base64');
    if (!data.subarray(0, JPEG_START.length).equals(JPEG_START)) {
      const message = 'Rasm JPEG formatida bo‘lsin.';
      throw new AppException(HttpStatus.BAD_REQUEST, 'INVALID_PHOTO', message, {
        photo: [message],
      });
    }
    const photo = await this.prisma.personPhoto.upsert({
      where: { personId },
      create: { personId, data },
      update: { data },
      select: { updatedAt: true },
    });
    return photoUrl(photo);
  }

  async remove(personId: string): Promise<void> {
    await this.prisma.personPhoto.deleteMany({ where: { personId } });
  }

  async read(personId: string): Promise<Buffer> {
    const photo = await this.prisma.personPhoto.findUnique({
      where: { personId },
    });
    if (!photo) throw new NotFoundException();
    return Buffer.from(photo.data);
  }
}
