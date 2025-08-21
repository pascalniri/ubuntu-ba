/*
  Warnings:

  - You are about to drop the column `goalId` on the `Medicine` table. All the data in the column will be lost.
  - You are about to drop the column `goalId` on the `interventions` table. All the data in the column will be lost.
  - You are about to drop the column `goalId` on the `treatments` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."TreatmentObjective" AS ENUM ('ProlongLife', 'ReduceBurden', 'DelayProgression', 'Palliation', 'Cure', 'SymptomControl');

-- DropForeignKey
ALTER TABLE "public"."Medicine" DROP CONSTRAINT "Medicine_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."interventions" DROP CONSTRAINT "interventions_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."treatments" DROP CONSTRAINT "treatments_goalId_fkey";

-- AlterTable
ALTER TABLE "public"."Medicine" DROP COLUMN "goalId";

-- AlterTable
ALTER TABLE "public"."interventions" DROP COLUMN "goalId";

-- AlterTable
ALTER TABLE "public"."treatments" DROP COLUMN "goalId";

-- DropEnum
DROP TYPE "public"."TreatmentGoal";

-- CreateTable
CREATE TABLE "public"."InterventionGoal" (
    "goalId" TEXT NOT NULL,
    "interventionId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InterventionGoal_pkey" PRIMARY KEY ("goalId","interventionId")
);

-- CreateTable
CREATE TABLE "public"."MedicineGoal" (
    "goalId" TEXT NOT NULL,
    "medicineId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MedicineGoal_pkey" PRIMARY KEY ("goalId","medicineId")
);

-- CreateTable
CREATE TABLE "public"."TreatmentGoal" (
    "goalId" TEXT NOT NULL,
    "treatmentId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TreatmentGoal_pkey" PRIMARY KEY ("goalId","treatmentId")
);

-- CreateIndex
CREATE INDEX "InterventionGoal_interventionId_idx" ON "public"."InterventionGoal"("interventionId");

-- CreateIndex
CREATE INDEX "MedicineGoal_medicineId_idx" ON "public"."MedicineGoal"("medicineId");

-- CreateIndex
CREATE INDEX "TreatmentGoal_treatmentId_idx" ON "public"."TreatmentGoal"("treatmentId");

-- AddForeignKey
ALTER TABLE "public"."InterventionGoal" ADD CONSTRAINT "InterventionGoal_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."InterventionGoal" ADD CONSTRAINT "InterventionGoal_interventionId_fkey" FOREIGN KEY ("interventionId") REFERENCES "public"."interventions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."MedicineGoal" ADD CONSTRAINT "MedicineGoal_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."MedicineGoal" ADD CONSTRAINT "MedicineGoal_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "public"."Medicine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TreatmentGoal" ADD CONSTRAINT "TreatmentGoal_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TreatmentGoal" ADD CONSTRAINT "TreatmentGoal_treatmentId_fkey" FOREIGN KEY ("treatmentId") REFERENCES "public"."treatments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
