-- CreateEnum
CREATE TYPE "public"."ApplicabilityStatus" AS ENUM ('Recommended', 'Optional', 'NotRecommended', 'Contraindicated');

-- CreateTable
CREATE TABLE "public"."GoalOfCare" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "GoalOfCare_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."GoalInterventionApplicability" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "interventionId" TEXT NOT NULL,
    "status" "public"."ApplicabilityStatus" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoalInterventionApplicability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."GoalMedicineApplicability" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "medicineId" TEXT NOT NULL,
    "status" "public"."ApplicabilityStatus" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoalMedicineApplicability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PatientGoalOfCare" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_date" TIMESTAMP(3),
    "reason" TEXT,
    "changed_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientGoalOfCare_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GoalOfCare_name_key" ON "public"."GoalOfCare"("name");

-- CreateIndex
CREATE UNIQUE INDEX "GoalInterventionApplicability_goalId_interventionId_key" ON "public"."GoalInterventionApplicability"("goalId", "interventionId");

-- CreateIndex
CREATE UNIQUE INDEX "GoalMedicineApplicability_goalId_medicineId_key" ON "public"."GoalMedicineApplicability"("goalId", "medicineId");

-- CreateIndex
CREATE INDEX "PatientGoalOfCare_patientId_start_date_idx" ON "public"."PatientGoalOfCare"("patientId", "start_date");

-- AddForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" ADD CONSTRAINT "GoalInterventionApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalInterventionApplicability" ADD CONSTRAINT "GoalInterventionApplicability_interventionId_fkey" FOREIGN KEY ("interventionId") REFERENCES "public"."interventions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" ADD CONSTRAINT "GoalMedicineApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalMedicineApplicability" ADD CONSTRAINT "GoalMedicineApplicability_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "public"."Medicine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
