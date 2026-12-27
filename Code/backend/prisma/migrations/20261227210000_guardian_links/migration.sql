CREATE TYPE "GuardianRelationship" AS ENUM ('FATHER', 'MOTHER', 'GUARDIAN');
CREATE TYPE "GuardianLinkStatus" AS ENUM ('PENDING', 'ACTIVE', 'REJECTED', 'ENDED');

CREATE TABLE "GuardianLink" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "guardianId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "relationship" "GuardianRelationship" NOT NULL,
    "status" "GuardianLinkStatus" NOT NULL,
    "addedByStudent" BOOLEAN NOT NULL,
    "rejectionReason" TEXT,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE,

    CONSTRAINT "GuardianLink_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GuardianLink_self_check" CHECK ("guardianId" <> "studentId"),
    CONSTRAINT "GuardianLink_dates_check" CHECK ("endsOn" >= "startsOn"),
    -- Rad etilganda sabab shart. Administrator rad javobini yopganda (ENDED) sabab tarixda qoladi.
    CONSTRAINT "GuardianLink_reason_check" CHECK (
        CASE "status"
            WHEN 'REJECTED' THEN "rejectionReason" IS NOT NULL
            WHEN 'ENDED' THEN TRUE
            ELSE "rejectionReason" IS NULL
        END
    )
);

CREATE INDEX "GuardianLink_guardianId_idx" ON "GuardianLink"("guardianId");
CREATE INDEX "GuardianLink_studentId_idx" ON "GuardianLink"("studentId");
-- Bir juftlikda bitta ochiq so‘rov yoki bog‘lanish.
CREATE UNIQUE INDEX "GuardianLink_open_key" ON "GuardianLink"("guardianId", "studentId") WHERE "status" IN ('PENDING', 'ACTIVE');

ALTER TABLE "GuardianLink" ADD CONSTRAINT "GuardianLink_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GuardianLink" ADD CONSTRAINT "GuardianLink_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
