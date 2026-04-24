-- CreateEnum
CREATE TYPE "public"."VisitStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'MISSED');

-- AlterTable
ALTER TABLE "public"."PatientVisit" ADD COLUMN     "check_in_time" TIMESTAMP(3),
ADD COLUMN     "next_follow_up_notes" TEXT,
ADD COLUMN     "status" "public"."VisitStatus" NOT NULL DEFAULT 'COMPLETED',
ADD COLUMN     "visit_summary" TEXT;
