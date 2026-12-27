-- CreateTable
CREATE TABLE "PersonPhoto" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "personId" UUID NOT NULL,
    "data" BYTEA NOT NULL,

    CONSTRAINT "PersonPhoto_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PersonPhoto_data_size" CHECK (octet_length("data") BETWEEN 1 AND 100000)
);

-- CreateIndex
CREATE UNIQUE INDEX "PersonPhoto_personId_key" ON "PersonPhoto"("personId");

-- AddForeignKey
ALTER TABLE "PersonPhoto" ADD CONSTRAINT "PersonPhoto_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
