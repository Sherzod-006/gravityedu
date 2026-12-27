-- 8 xonali ID. Sanoq 90 000 000 bilan umumiy bo'luvchisi yo'q songa ko'paytiriladi:
-- qiymatlar ketma-ket ko'rinmaydi va 90 million shaxsgacha takrorlanmaydi.
CREATE SEQUENCE "Person_publicId_seq";

CREATE FUNCTION next_public_id() RETURNS text LANGUAGE sql VOLATILE AS $$
  SELECT (10000000 + (nextval('"Person_publicId_seq"') * 48271321 + 30817253) % 90000000)::text
$$;

-- Mavjud shaxslar ham ustun qo'shilayotganda ID oladi.
-- AlterTable
ALTER TABLE "Person" ADD COLUMN "publicId" TEXT NOT NULL DEFAULT next_public_id(),
ADD COLUMN "birthDate" DATE,
ADD COLUMN "phone" TEXT,
ADD COLUMN "region" TEXT,
ADD COLUMN "district" TEXT,
ADD COLUMN "address" TEXT;

ALTER TABLE "Person"
  ADD CONSTRAINT "Person_publicId_format" CHECK ("publicId" ~ '^[1-9][0-9]{7}$'),
  ADD CONSTRAINT "Person_birthDate_min" CHECK ("birthDate" >= DATE '1900-01-01'),
  ADD CONSTRAINT "Person_phone_format" CHECK ("phone" ~ '^\+[1-9][0-9]{7,14}$');

-- CreateIndex
CREATE UNIQUE INDEX "Person_publicId_key" ON "Person"("publicId");
