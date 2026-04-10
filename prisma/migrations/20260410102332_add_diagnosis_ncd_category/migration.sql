/*
  Warnings:

  - The `painSeverityId` column on the `Patient` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."NcdCategory" AS ENUM ('CARDIOVASCULAR', 'CANCER', 'DIABETES', 'NEUROLOGICAL', 'RESPIRATORY', 'NOT_APPLICABLE');

-- DropForeignKey
ALTER TABLE "public"."Patient" DROP CONSTRAINT "Patient_painSeverityId_fkey";

-- AlterTable
ALTER TABLE "public"."Diagnosis" ADD COLUMN     "ncdCategory" "public"."NcdCategory";

-- AlterTable
ALTER TABLE "public"."Patient" DROP COLUMN "painSeverityId",
ADD COLUMN     "painSeverityId" UUID;

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_painSeverityId_fkey" FOREIGN KEY ("painSeverityId") REFERENCES "public"."PainSeverity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
