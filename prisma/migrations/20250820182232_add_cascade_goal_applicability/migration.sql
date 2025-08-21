/*
  Warnings:

  - You are about to drop the column `category` on the `treatments` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" DROP CONSTRAINT "GoalInterventionApplicability_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" DROP CONSTRAINT "GoalInterventionApplicability_interventionId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" DROP CONSTRAINT "GoalMedicineApplicability_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" DROP CONSTRAINT "GoalMedicineApplicability_medicineId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" DROP CONSTRAINT "GoalTreatmentApplicability_goalId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" DROP CONSTRAINT "GoalTreatmentApplicability_treatmentId_fkey";

-- AlterTable
ALTER TABLE "public"."treatments" DROP COLUMN "category";

-- AddForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" ADD CONSTRAINT "GoalInterventionApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" ADD CONSTRAINT "GoalInterventionApplicability_interventionId_fkey" FOREIGN KEY ("interventionId") REFERENCES "public"."interventions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" ADD CONSTRAINT "GoalMedicineApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" ADD CONSTRAINT "GoalMedicineApplicability_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "public"."Medicine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" ADD CONSTRAINT "GoalTreatmentApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" ADD CONSTRAINT "GoalTreatmentApplicability_treatmentId_fkey" FOREIGN KEY ("treatmentId") REFERENCES "public"."treatments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
