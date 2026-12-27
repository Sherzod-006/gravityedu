CREATE TABLE "ActivityEvent" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "personId" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT[],
    "subjectId" UUID,
    "schoolId" UUID,
    "atSchool" BOOLEAN,
    "placeSchoolId" UUID,

    CONSTRAINT "ActivityEvent_pkey" PRIMARY KEY ("id"),
    -- Maktab faqat shaxs maktabda bo‘lganda yoziladi.
    CONSTRAINT "ActivityEvent_place_check" CHECK (("placeSchoolId" IS NOT NULL) = ("atSchool" IS TRUE))
);

CREATE INDEX "ActivityEvent_personId_createdAt_idx" ON "ActivityEvent"("personId", "createdAt");

ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_placeSchoolId_fkey" FOREIGN KEY ("placeSchoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
