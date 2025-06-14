-- CreateEnum
CREATE TYPE "VisitType" AS ENUM ('OPD', 'IPD', 'Emergency', 'FollowUp', 'Other');

-- CreateTable
CREATE TABLE "PatientVisit" (
    "id" TEXT NOT NULL,
    "visit_type" "VisitType" NOT NULL,
    "visit_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "next_follow_up_date" TIMESTAMP(3),
    "notes" TEXT,
    "attending_user_id" TEXT NOT NULL,
    "visit_sequence_id" INTEGER NOT NULL,
    "patient_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "PatientVisit_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PatientVisit" ADD CONSTRAINT "PatientVisit_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientVisit" ADD CONSTRAINT "PatientVisit_attending_user_id_fkey" FOREIGN KEY ("attending_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
