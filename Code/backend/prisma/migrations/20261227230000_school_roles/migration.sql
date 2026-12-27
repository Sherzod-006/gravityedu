-- AlterTable
ALTER TABLE "SchoolMembership" ADD COLUMN     "roleId" UUID;

-- CreateTable
CREATE TABLE "SchoolRole" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "schoolId" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT,
    "gradeFrom" INTEGER,
    "gradeTo" INTEGER,
    "permissions" TEXT[],
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "SchoolRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolRoleSuperior" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "roleId" UUID NOT NULL,
    "superiorId" UUID NOT NULL,

    CONSTRAINT "SchoolRoleSuperior_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SchoolRole_schoolId_idx" ON "SchoolRole"("schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolRole_id_schoolId_code_key" ON "SchoolRole"("id", "schoolId", "code");

-- CreateIndex
CREATE INDEX "SchoolRoleSuperior_superiorId_idx" ON "SchoolRoleSuperior"("superiorId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolRoleSuperior_roleId_superiorId_key" ON "SchoolRoleSuperior"("roleId", "superiorId");

ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_name_check" CHECK (("code" = 'CUSTOM') = ("name" IS NOT NULL));
ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_grades_check" CHECK (
    ("gradeFrom" IS NULL AND "gradeTo" IS NULL)
    OR ("gradeFrom" IS NOT NULL AND "gradeTo" IS NOT NULL AND "gradeFrom" BETWEEN 1 AND "gradeTo" AND "gradeTo" <= 11)
);
ALTER TABLE "SchoolRoleSuperior" ADD CONSTRAINT "SchoolRoleSuperior_self_check" CHECK ("roleId" <> "superiorId");
-- Tizim roli maktabda bitta, maktab qo‘shgan rollarning nomi takrorlanmaydi.
CREATE UNIQUE INDEX "SchoolRole_code_key" ON "SchoolRole"("schoolId", "code") WHERE "code" <> 'CUSTOM';
CREATE UNIQUE INDEX "SchoolRole_name_key" ON "SchoolRole"("schoolId", lower("name")) WHERE "archivedAt" IS NULL;

-- Mavjud maktablarga tizim rollari. Avvalgi rollarning huquqi o‘zgarmaydi. Yangi maktabniki: people/roles.ts.
INSERT INTO "SchoolRole" ("id", "updatedAt", "schoolId", "code", "gradeFrom", "gradeTo", "permissions")
SELECT gen_random_uuid(), CURRENT_TIMESTAMP, s."id", r.code, r.low, r.high, r.permissions
FROM "School" s CROSS JOIN (VALUES
    ('SCHOOL_ADMIN', NULL::int, NULL::int, ARRAY['STAFF_VIEW', 'STAFF_ASSIGN', 'STUDENTS_VIEW', 'STUDENTS_ADD', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW', 'GUARDIANS_MANAGE', 'STATISTICS_VIEW', 'ACTIVITY_VIEW', 'GATE_OPEN', 'ROLES_MANAGE']),
    ('DIRECTOR', NULL, NULL, ARRAY['STAFF_VIEW', 'STUDENTS_VIEW', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW', 'STATISTICS_VIEW', 'ACTIVITY_VIEW']),
    ('DEPUTY_DIRECTOR', NULL, NULL, ARRAY['STAFF_VIEW', 'STUDENTS_VIEW', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW', 'STATISTICS_VIEW']),
    ('HEAD_OF_TEACHERS', NULL, NULL, ARRAY['STAFF_VIEW', 'CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('HEAD_OF_STUDENTS', NULL, NULL, ARRAY['STUDENTS_VIEW', 'CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('PRIMARY_HEAD', 1, 4, ARRAY['STUDENTS_VIEW', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW']),
    ('SENIOR_HEAD', 5, 11, ARRAY['STUDENTS_VIEW', 'CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW']),
    ('ACADEMIC_MANAGER', NULL, NULL, ARRAY['CLASSES_VIEW', 'CLASSES_MANAGE', 'GUARDIANS_VIEW']),
    ('TEACHER', NULL, NULL, ARRAY['CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('HOMEROOM_TEACHER', NULL, NULL, ARRAY['STUDENTS_VIEW', 'CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('ACCOUNTANT', NULL, NULL, ARRAY['CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('ADMISSION_OFFICER', NULL, NULL, ARRAY['CLASSES_VIEW', 'GUARDIANS_VIEW']),
    ('STUDENT', NULL, NULL, ARRAY[]::text[]),
    ('PARENT', NULL, NULL, ARRAY[]::text[])
) AS r(code, low, high, permissions);

INSERT INTO "SchoolRoleSuperior" ("id", "updatedAt", "roleId", "superiorId")
SELECT gen_random_uuid(), CURRENT_TIMESTAMP, role."id", superior."id"
FROM (VALUES
    ('DIRECTOR', 'SCHOOL_ADMIN'),
    ('DEPUTY_DIRECTOR', 'DIRECTOR'), ('HEAD_OF_TEACHERS', 'DIRECTOR'), ('HEAD_OF_STUDENTS', 'DIRECTOR'),
    ('PRIMARY_HEAD', 'DIRECTOR'), ('SENIOR_HEAD', 'DIRECTOR'), ('ACADEMIC_MANAGER', 'DIRECTOR'),
    ('ACCOUNTANT', 'DIRECTOR'), ('ADMISSION_OFFICER', 'DIRECTOR'),
    ('TEACHER', 'HEAD_OF_TEACHERS'), ('TEACHER', 'PRIMARY_HEAD'), ('TEACHER', 'SENIOR_HEAD'), ('TEACHER', 'ACADEMIC_MANAGER'),
    ('HOMEROOM_TEACHER', 'PRIMARY_HEAD'), ('HOMEROOM_TEACHER', 'SENIOR_HEAD')
) AS tree(code, superior)
JOIN "SchoolRole" role ON role."code" = tree.code
JOIN "SchoolRole" superior ON superior."code" = tree.superior AND superior."schoolId" = role."schoolId";

UPDATE "SchoolMembership" m SET "roleId" = r."id" FROM "SchoolRole" r WHERE r."schoolId" = m."schoolId" AND r."code" = m."roleCode";
ALTER TABLE "SchoolMembership" ALTER COLUMN "roleId" SET NOT NULL;
-- Rol kodini endi tashqi kalit tekshiradi. CUSTOM kodli rollar ko‘p, shuning uchun ochiq a’zolik rol bo‘yicha yagona.
ALTER TABLE "SchoolMembership" DROP CONSTRAINT "SchoolMembership_roleCode";
DROP INDEX "SchoolMembership_open_key";
CREATE UNIQUE INDEX "SchoolMembership_open_key" ON "SchoolMembership"("personId", "roleId") WHERE "status" <> 'ENDED';

-- AddForeignKey
ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRoleSuperior" ADD CONSTRAINT "SchoolRoleSuperior_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "SchoolRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRoleSuperior" ADD CONSTRAINT "SchoolRoleSuperior_superiorId_fkey" FOREIGN KEY ("superiorId") REFERENCES "SchoolRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolMembership" ADD CONSTRAINT "SchoolMembership_roleId_schoolId_roleCode_fkey" FOREIGN KEY ("roleId", "schoolId", "roleCode") REFERENCES "SchoolRole"("id", "schoolId", "code") ON DELETE RESTRICT ON UPDATE CASCADE;

