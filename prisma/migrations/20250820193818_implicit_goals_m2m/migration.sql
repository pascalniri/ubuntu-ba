/*
  Warnings:

  - You are about to drop the `InterventionGoal` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MedicineGoal` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TreatmentGoal` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."InterventionGoal" DROP CONSTRAINT "InterventionGoal_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."InterventionGoal" DROP CONSTRAINT "InterventionGoal_interventionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."MedicineGoal" DROP CONSTRAINT "MedicineGoal_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."MedicineGoal" DROP CONSTRAINT "MedicineGoal_medicineId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TreatmentGoal" DROP CONSTRAINT "TreatmentGoal_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TreatmentGoal" DROP CONSTRAINT "TreatmentGoal_treatmentId_fkey";

-- DropTable
DROP TABLE "public"."InterventionGoal";

-- DropTable
DROP TABLE "public"."MedicineGoal";

-- DropTable
DROP TABLE "public"."TreatmentGoal";

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToIntervention" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToIntervention_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToMedicine" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToMedicine_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToTreatment" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToTreatment_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_GoalOfCareToIntervention_B_index" ON "public"."_GoalOfCareToIntervention"("B");

-- CreateIndex
CREATE INDEX "_GoalOfCareToMedicine_B_index" ON "public"."_GoalOfCareToMedicine"("B");

-- CreateIndex
CREATE INDEX "_GoalOfCareToTreatment_B_index" ON "public"."_GoalOfCareToTreatment"("B");

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToIntervention" ADD CONSTRAINT "_GoalOfCareToIntervention_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToIntervention" ADD CONSTRAINT "_GoalOfCareToIntervention_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."interventions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToMedicine" ADD CONSTRAINT "_GoalOfCareToMedicine_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToMedicine" ADD CONSTRAINT "_GoalOfCareToMedicine_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."Medicine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToTreatment" ADD CONSTRAINT "_GoalOfCareToTreatment_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToTreatment" ADD CONSTRAINT "_GoalOfCareToTreatment_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."treatments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
