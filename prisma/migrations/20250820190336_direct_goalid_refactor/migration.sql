/*
  Warnings:

  - You are about to drop the `GoalInterventionApplicability` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GoalMedicineApplicability` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GoalTreatmentApplicability` table. If the table is not empty, all the data it contains will be lost.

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
ALTER TABLE "public"."Medicine" ADD COLUMN     "goalId" TEXT;

-- AlterTable
ALTER TABLE "public"."interventions" ADD COLUMN     "goalId" TEXT;

-- AlterTable
ALTER TABLE "public"."treatments" ADD COLUMN     "goalId" TEXT;

-- DropTable
DROP TABLE "public"."GoalInterventionApplicability";

-- DropTable
DROP TABLE "public"."GoalMedicineApplicability";

-- DropTable
DROP TABLE "public"."GoalTreatmentApplicability";

-- DropEnum
DROP TYPE "public"."ApplicabilityStatus";

-- AddForeignKey
ALTER TABLE "public"."Medicine" ADD CONSTRAINT "Medicine_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."interventions" ADD CONSTRAINT "interventions_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."treatments" ADD CONSTRAINT "treatments_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE SET NULL ON UPDATE CASCADE;
