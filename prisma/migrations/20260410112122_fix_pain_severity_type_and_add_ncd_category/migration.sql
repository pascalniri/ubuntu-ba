-- CreateEnum
CREATE TYPE "public"."NcdCategory" AS ENUM ('CARDIOVASCULAR', 'CANCER', 'DIABETES', 'NEUROLOGICAL', 'RESPIRATORY', 'NOT_APPLICABLE');

-- AlterTable
ALTER TABLE "public"."Diagnosis" ADD COLUMN     "ncdCategory" "public"."NcdCategory";
