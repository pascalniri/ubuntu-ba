/*
  Warnings:

  - A unique constraint covering the columns `[idNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[passportNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[applicationNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[refugeeNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "patient_id_number_unique" ON "Patient"("idNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_passport_number_unique" ON "Patient"("passportNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_application_number_unique" ON "Patient"("applicationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_refugee_number_unique" ON "Patient"("refugeeNumber");
