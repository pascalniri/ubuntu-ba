-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "age" INTEGER,
ADD COLUMN     "registrationSource" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "yearOfBirth" INTEGER;
