-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "dateOfDeath" TEXT,
ADD COLUMN     "emrPatientId" TEXT,
ADD COLUMN     "facilityId" TEXT,
ADD COLUMN     "freeTextDiagnosis" TEXT,
ADD COLUMN     "hospitalisedId" TEXT,
ADD COLUMN     "otherPainMedicine" TEXT,
ADD COLUMN     "painMedicine" TEXT,
ADD COLUMN     "painScore" TEXT,
ADD COLUMN     "placeOfDeath" TEXT,
ADD COLUMN     "selectedFacilityType" TEXT,
ALTER COLUMN "firstname" DROP NOT NULL,
ALTER COLUMN "lastname" DROP NOT NULL,
ALTER COLUMN "gender" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
