-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('PENDING', 'ACTIVE', 'TRANSFERRED', 'WITHDRAWN', 'GRADUATED');

-- CreateTable
CREATE TABLE "AcademicYear" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "name" TEXT NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE NOT NULL,

    CONSTRAINT "AcademicYear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GradeLevel" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "number" INTEGER NOT NULL,

    CONSTRAINT "GradeLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassGroup" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "schoolId" UUID NOT NULL,
    "academicYearId" UUID NOT NULL,
    "gradeLevelId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "homeroomMembershipId" UUID,

    CONSTRAINT "ClassGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentEnrollment" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "studentId" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "academicYearId" UUID NOT NULL,
    "classGroupId" UUID NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE,
    "status" "EnrollmentStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "StudentEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AcademicYear_startsOn_key" ON "AcademicYear"("startsOn");

-- CreateIndex
CREATE UNIQUE INDEX "GradeLevel_number_key" ON "GradeLevel"("number");

-- CreateIndex
CREATE UNIQUE INDEX "ClassGroup_schoolId_academicYearId_gradeLevelId_name_key" ON "ClassGroup"("schoolId", "academicYearId", "gradeLevelId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "ClassGroup_id_schoolId_academicYearId_key" ON "ClassGroup"("id", "schoolId", "academicYearId");

-- CreateIndex
CREATE INDEX "StudentEnrollment_studentId_idx" ON "StudentEnrollment"("studentId");

-- CreateIndex
CREATE INDEX "StudentEnrollment_classGroupId_idx" ON "StudentEnrollment"("classGroupId");

-- AddForeignKey
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_gradeLevelId_fkey" FOREIGN KEY ("gradeLevelId") REFERENCES "GradeLevel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_homeroomMembershipId_fkey" FOREIGN KEY ("homeroomMembershipId") REFERENCES "SchoolMembership"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_classGroupId_schoolId_academicYearId_fkey" FOREIGN KEY ("classGroupId", "schoolId", "academicYearId") REFERENCES "ClassGroup"("id", "schoolId", "academicYearId") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "AcademicYear" ADD CONSTRAINT "AcademicYear_dates_check" CHECK ("endsOn" > "startsOn");
ALTER TABLE "GradeLevel" ADD CONSTRAINT "GradeLevel_number_check" CHECK ("number" BETWEEN 1 AND 11);
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_capacity_check" CHECK ("capacity" > 0);
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_dates_check" CHECK ("endsOn" >= "startsOn");
-- Tugagan davrning oxirgi kuni bor, davom etayotganiniki yo‘q.
ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_status_check" CHECK (("status" IN ('PENDING', 'ACTIVE')) = ("endsOn" IS NULL));
-- O‘quvchi bitta maktabda, bir o‘quv yilida faqat bitta sinfda o‘qiydi.
CREATE UNIQUE INDEX "StudentEnrollment_active_key" ON "StudentEnrollment"("studentId", "schoolId", "academicYearId") WHERE "status" = 'ACTIVE';

-- 1–11 daraja hamma maktab uchun umumiy.
INSERT INTO "GradeLevel" ("id", "updatedAt", "number") SELECT gen_random_uuid(), CURRENT_TIMESTAMP, number FROM generate_series(1, 11) AS number;
