/*
  Warnings:

  - You are about to drop the column `emrPatientId` on the `Patient` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Patient_emrPatientId_key";

-- AlterTable
ALTER TABLE "Patient" DROP COLUMN "emrPatientId";
