-- CreateEnum
CREATE TYPE "EnrollmentType" AS ENUM ('New', 'Returning');

-- CreateTable
CREATE TABLE "PatientEnrollment" (
    "id" TEXT NOT NULL,
    "enrollmentType" "EnrollmentType" NOT NULL,
    "transferIn" BOOLEAN NOT NULL,
    "registrationYear" TEXT NOT NULL,
    "primaryDiagnosis" TEXT NOT NULL,
    "diagnosisDate" TIMESTAMP(3) NOT NULL,
    "diagnosisStage" TEXT,
    "secondaryDiagnoses" TEXT[],
    "ecogScale" INTEGER NOT NULL,
    "patientId" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "PatientEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PatientEnrollment_patientId_key" ON "PatientEnrollment"("patientId");

-- AddForeignKey
ALTER TABLE "PatientEnrollment" ADD CONSTRAINT "PatientEnrollment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientEnrollment" ADD CONSTRAINT "PatientEnrollment_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
