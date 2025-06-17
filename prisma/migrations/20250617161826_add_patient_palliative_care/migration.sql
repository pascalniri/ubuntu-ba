-- CreateEnum
CREATE TYPE "TreatmentGoal" AS ENUM ('ProlongLife', 'ReduceBurden', 'DelayProgression', 'Palliation', 'Cure', 'SymptomControl');

-- CreateEnum
CREATE TYPE "TreatmentType" AS ENUM ('Drugs', 'NonPharmacological');

-- CreateEnum
CREATE TYPE "EndOfLifeStatus" AS ENUM ('Died', 'Active', 'DischargedAlive', 'LostToFollowup');

-- CreateEnum
CREATE TYPE "PreferredPlace" AS ENUM ('Home', 'HealthFacility', 'Other');

-- CreateEnum
CREATE TYPE "BereavementPlan" AS ENUM ('Yes', 'No');

-- CreateEnum
CREATE TYPE "PlaceOfDeath" AS ENUM ('Home', 'HealthFacility', 'Other');

-- CreateTable
CREATE TABLE "PatientPalliativeCare" (
    "id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "active_treatments" JSONB,
    "symptom_treatments" JSONB,
    "non_pharmacological_interventions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "psychosocial_supports" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "end_of_life_care" JSONB,
    "traditional_medicine" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "PatientPalliativeCare_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PatientPalliativeCare_patient_id_key" ON "PatientPalliativeCare"("patient_id");

-- AddForeignKey
ALTER TABLE "PatientPalliativeCare" ADD CONSTRAINT "PatientPalliativeCare_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
