-- Make facilityId nullable to allow enrollment without facility when notReferred = true
ALTER TABLE "public"."PatientEnrollment" ALTER COLUMN "facilityId" DROP NOT NULL;
