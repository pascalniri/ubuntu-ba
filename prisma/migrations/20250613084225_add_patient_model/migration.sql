-- CreateEnum
CREATE TYPE "IdType" AS ENUM ('NationalId', 'Passport', 'ForeignId', 'RefugeeId', 'ApplicationNumber', 'NoDocument');

-- CreateEnum
CREATE TYPE "MaritalStatus" AS ENUM ('Single', 'Married', 'Divorced', 'Widowed', 'Other');

-- CreateEnum
CREATE TYPE "SettlementArea" AS ENUM ('Urban', 'Rural');

-- CreateEnum
CREATE TYPE "HIVStatus" AS ENUM ('Negative', 'Positive', 'PreferNotToSay', 'Unknown');

-- CreateEnum
CREATE TYPE "ElectricityAccess" AS ENUM ('Yes', 'No');

-- AlterEnum
ALTER TYPE "Gender" ADD VALUE 'PreferNotToSay';

-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL,
    "idType" "IdType",
    "idNumber" TEXT,
    "passportNumber" TEXT,
    "applicationNumber" TEXT,
    "refugeeNumber" TEXT,
    "refugeeCamp" TEXT,
    "ubuntuHealthId" TEXT,
    "firstname" TEXT NOT NULL,
    "lastname" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "gender" "Gender" NOT NULL,
    "maritalStatus" "MaritalStatus",
    "primaryPhoneNumber" TEXT,
    "secondaryPhoneNumber" TEXT,
    "emailAddress" TEXT,
    "nationality" TEXT,
    "province" TEXT,
    "district" TEXT,
    "sector" TEXT,
    "cell" TEXT,
    "village" TEXT,
    "livingAddress" TEXT,
    "settlementArea" "SettlementArea",
    "accessToElectricity" "ElectricityAccess",
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "modeOfTransport" TEXT,
    "occupation" TEXT,
    "occupationOther" TEXT,
    "income" TEXT,
    "familySize" INTEGER,
    "nextOfKinNames" TEXT,
    "nextOfKinRelation" TEXT,
    "nextOfKinPhoneNumber" TEXT,
    "hivStatus" "HIVStatus",
    "createdBy" TEXT NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Patient_ubuntuHealthId_key" ON "Patient"("ubuntuHealthId");

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
