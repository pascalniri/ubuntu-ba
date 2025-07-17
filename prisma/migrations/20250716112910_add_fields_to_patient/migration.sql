-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "admissionDate" TIMESTAMP(3),
ADD COLUMN     "cancerDiagnosisId" TEXT,
ADD COLUMN     "dobType" TEXT,
ADD COLUMN     "enrollmentDate" TIMESTAMP(3),
ADD COLUMN     "outcome" TEXT,
ADD COLUMN     "referredFromFacilityId" TEXT,
ADD COLUMN     "status" TEXT,
ALTER COLUMN "dateOfBirth" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_cancerDiagnosisId_fkey" FOREIGN KEY ("cancerDiagnosisId") REFERENCES "Diagnosis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_referredFromFacilityId_fkey" FOREIGN KEY ("referredFromFacilityId") REFERENCES "Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
