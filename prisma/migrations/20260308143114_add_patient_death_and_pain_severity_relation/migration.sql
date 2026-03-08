-- AlterTable
ALTER TABLE "public"."Patient" ADD COLUMN     "painSeverityId" TEXT;

-- CreateTable
CREATE TABLE "public"."PatientDeath" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "dateOfDeath" TIMESTAMP(3) NOT NULL,
    "placeOfDeath" "public"."PlaceOfDeath" NOT NULL,
    "otherLocation" TEXT,
    "causeOfDeath" TEXT,
    "recordedById" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PatientDeath_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PatientDeath_patientId_key" ON "public"."PatientDeath"("patientId");

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_painSeverityId_fkey" FOREIGN KEY ("painSeverityId") REFERENCES "public"."PainSeverity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientDeath" ADD CONSTRAINT "PatientDeath_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientDeath" ADD CONSTRAINT "PatientDeath_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
