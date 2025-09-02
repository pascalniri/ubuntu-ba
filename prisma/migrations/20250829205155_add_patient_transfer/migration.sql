-- CreateEnum
CREATE TYPE "public"."TransferStatus" AS ENUM ('REQUESTED', 'ACCEPTED', 'DECLINED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."UrgencyLevel" AS ENUM ('ROUTINE', 'URGENT', 'EMERGENCY');

-- CreateTable
CREATE TABLE "public"."PatientTransfer" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "fromFacilityId" TEXT NOT NULL,
    "toFacilityId" TEXT NOT NULL,
    "status" "public"."TransferStatus" NOT NULL DEFAULT 'REQUESTED',
    "reason" TEXT,
    "notes" TEXT,
    "urgency" "public"."UrgencyLevel" NOT NULL DEFAULT 'ROUTINE',
    "contactPerson" TEXT,
    "contactPhone" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acceptedAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "created_by_user_id" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientTransfer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PatientTransfer_toFacilityId_status_idx" ON "public"."PatientTransfer"("toFacilityId", "status");

-- CreateIndex
CREATE INDEX "PatientTransfer_fromFacilityId_status_idx" ON "public"."PatientTransfer"("fromFacilityId", "status");

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_fromFacilityId_fkey" FOREIGN KEY ("fromFacilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_toFacilityId_fkey" FOREIGN KEY ("toFacilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
