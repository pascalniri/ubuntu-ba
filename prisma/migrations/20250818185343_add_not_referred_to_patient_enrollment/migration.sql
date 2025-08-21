-- AlterTable
ALTER TABLE "public"."PatientEnrollment" ADD COLUMN     "isSelfReferred" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "notReferred" BOOLEAN NOT NULL DEFAULT false;
