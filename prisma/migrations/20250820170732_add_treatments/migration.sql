-- CreateTable
CREATE TABLE "public"."treatments" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "treatments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."GoalTreatmentApplicability" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "treatmentId" TEXT NOT NULL,
    "status" "public"."ApplicabilityStatus" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoalTreatmentApplicability_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "treatments_name_key" ON "public"."treatments"("name");

-- CreateIndex
CREATE UNIQUE INDEX "GoalTreatmentApplicability_goalId_treatmentId_key" ON "public"."GoalTreatmentApplicability"("goalId", "treatmentId");

-- AddForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" ADD CONSTRAINT "GoalTreatmentApplicability_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."GoalTreatmentApplicability" ADD CONSTRAINT "GoalTreatmentApplicability_treatmentId_fkey" FOREIGN KEY ("treatmentId") REFERENCES "public"."treatments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
