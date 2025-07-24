/*
  Warnings:

  - A unique constraint covering the columns `[emrPatientId]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "emrPatientId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Patient_emrPatientId_key" ON "Patient"("emrPatientId");
