-- DropForeignKey
ALTER TABLE "public"."PatientPalliativeCareHistory" DROP CONSTRAINT "PatientPalliativeCareHistory_patientId_fkey";

-- DropIndex
DROP INDEX "public"."PatientPalliativeCareHistory_patientId_created_at_idx";

-- AlterTable
ALTER TABLE "public"."PatientPalliativeCareHistory" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "public"."PatientVisit" ADD COLUMN     "discharge_care_instructions" TEXT,
ADD COLUMN     "discharge_datetime" TIMESTAMP(3),
ADD COLUMN     "discharge_follow_up_location" TEXT,
ADD COLUMN     "discharge_reason" TEXT;

-- AddForeignKey
ALTER TABLE "public"."PatientPalliativeCareHistory" ADD CONSTRAINT "PatientPalliativeCareHistory_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
