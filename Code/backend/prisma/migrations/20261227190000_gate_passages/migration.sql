CREATE TYPE "PassageDirection" AS ENUM ('IN', 'OUT');

CREATE TABLE "GatePassage" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "personId" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "direction" "PassageDirection" NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "GatePassage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GatePassage_schoolId_occurredAt_idx" ON "GatePassage"("schoolId", "occurredAt");
CREATE INDEX "GatePassage_personId_schoolId_occurredAt_idx" ON "GatePassage"("personId", "schoolId", "occurredAt");

ALTER TABLE "GatePassage" ADD CONSTRAINT "GatePassage_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GatePassage" ADD CONSTRAINT "GatePassage_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
