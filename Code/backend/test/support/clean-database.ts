import type { PrismaService } from '../../src/prisma/prisma.service.js';

/** Bog‘lanish tartibida tozalaydi. Faqat test bazasida ishlaydi. */
export async function cleanDatabase(prisma: PrismaService): Promise<void> {
  const [{ name }] = await prisma.$queryRaw<
    { name: string }[]
  >`SELECT current_database()::text AS name`;
  if (!name.endsWith('_test')) throw new Error('Bu test bazasi emas.');
  await prisma.activityEvent.deleteMany();
  await prisma.guardianLink.deleteMany();
  await prisma.gatePassage.deleteMany();
  await prisma.studentEnrollment.deleteMany();
  await prisma.classGroup.deleteMany();
  await prisma.schoolMembership.deleteMany();
  await prisma.schoolRole.deleteMany();
  await prisma.school.deleteMany();
  await prisma.account.deleteMany();
  await prisma.person.deleteMany();
}
