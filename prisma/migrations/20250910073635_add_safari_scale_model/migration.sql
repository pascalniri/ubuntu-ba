-- DropForeignKey
ALTER TABLE "public"."PatientPalliativeCareHistory" DROP CONSTRAINT "PatientPalliativeCareHistory_patientId_fkey";

-- DropIndex
DROP INDEX "public"."PatientPalliativeCareHistory_patientId_created_at_idx";

-- AlterTable
ALTER TABLE "public"."PatientPalliativeCareHistory" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "public"."PatientVisit" ADD COLUMN     "discharge_care_instructions" TEXT,
ADD COLUMN     "discharge_datetime" TIMESTAMP(3),
ADD COLUMN     "discharge_follow_up_location" TEXT,
ADD COLUMN     "discharge_reason" TEXT;

-- CreateTable
CREATE TABLE "public"."safari_scale_options" (
    "id" SERIAL NOT NULL,
    "animal_id" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "management_tips" TEXT NOT NULL,
    "icon" VARCHAR(10) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "safari_scale_options_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "safari_scale_options_animal_id_key" ON "public"."safari_scale_options"("animal_id");

-- CreateIndex
CREATE INDEX "idx_safari_scale_animal_id" ON "public"."safari_scale_options"("animal_id");

-- CreateIndex
CREATE INDEX "idx_safari_scale_is_active" ON "public"."safari_scale_options"("is_active");

-- CreateIndex
CREATE INDEX "idx_safari_scale_sort_order" ON "public"."safari_scale_options"("sort_order");

-- AddForeignKey
ALTER TABLE "public"."PatientPalliativeCareHistory" ADD CONSTRAINT "PatientPalliativeCareHistory_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
