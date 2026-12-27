-- CreateEnum
CREATE TYPE "SchoolStatus" AS ENUM ('SETUP', 'ACTIVE', 'UNDER_REVIEW', 'SUSPENDED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('PENDING', 'ACTIVE', 'ENDED');

-- CreateTable
CREATE TABLE "School" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "status" "SchoolStatus" NOT NULL DEFAULT 'SETUP',

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolMembership" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "personId" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "roleCode" TEXT NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE,
    "status" "MembershipStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "SchoolMembership_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SchoolMembership_personId_idx" ON "SchoolMembership"("personId");

-- CreateIndex
CREATE INDEX "SchoolMembership_schoolId_roleCode_idx" ON "SchoolMembership"("schoolId", "roleCode");

-- AddForeignKey
ALTER TABLE "SchoolMembership" ADD CONSTRAINT "SchoolMembership_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolMembership" ADD CONSTRAINT "SchoolMembership_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Bir shaxsda bitta maktabda bir rol bo'yicha faqat bitta tugallanmagan a'zolik.
CREATE UNIQUE INDEX "SchoolMembership_open_key" ON "SchoolMembership"("personId", "schoolId", "roleCode") WHERE "status" <> 'ENDED';

ALTER TABLE "SchoolMembership" ADD CONSTRAINT "SchoolMembership_dates" CHECK ("endsOn" IS NULL OR "endsOn" >= "startsOn");
ALTER TABLE "SchoolMembership" ADD CONSTRAINT "SchoolMembership_roleCode" CHECK ("roleCode" IN ('SCHOOL_ADMIN', 'DIRECTOR', 'ACADEMIC_MANAGER', 'TEACHER', 'ACCOUNTANT', 'ADMISSION_OFFICER', 'STUDENT', 'PARENT'));
