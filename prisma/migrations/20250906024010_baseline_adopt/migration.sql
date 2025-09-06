/*
    Intentionally empty baseline placeholder.
    This migration was replaced by targeted, incremental migrations.
    Keeping it as a no-op avoids applying a full schema and lets only today’s migration run.
*/

-- CreateEnum
CREATE TYPE "public"."UrgencyLevel" AS ENUM ('ROUTINE', 'URGENT', 'EMERGENCY');

-- CreateTable
CREATE TABLE "public"."Facility" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "province" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "cell" TEXT,
    "district" TEXT,
    "sector" TEXT,
    "village" TEXT,

    CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "gender" "public"."Gender" NOT NULL,
    "facility_id" TEXT,
    "role" "public"."UserRole" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_superuser" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PasswordReset" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Patient" (
    "id" TEXT NOT NULL,
    "idType" "public"."IdType",
    "idNumber" TEXT,
    "passportNumber" TEXT,
    "applicationNumber" TEXT,
    "refugeeNumber" TEXT,
    "refugeeCamp" TEXT,
    "ubuntuHealthId" TEXT,
    "firstname" TEXT,
    "lastname" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "gender" "public"."Gender",
    "maritalStatus" "public"."MaritalStatus",
    "primaryPhoneNumber" TEXT,
    "secondaryPhoneNumber" TEXT,
    "emailAddress" TEXT,
    "nationality" TEXT,
    "province" TEXT,
    "district" TEXT,
    "sector" TEXT,
    "cell" TEXT,
    "village" TEXT,
    "livingAddress" TEXT,
    "settlementArea" "public"."SettlementArea",
    "accessToElectricity" "public"."ElectricityAccess",
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "modeOfTransport" TEXT,
    "occupation" TEXT,
    "occupationOther" TEXT,
    "income" TEXT,
    "familySize" INTEGER,
    "nextOfKinNames" TEXT,
    "nextOfKinRelation" TEXT,
    "nextOfKinPhoneNumber" TEXT,
    "hivStatus" "public"."HIVStatus",
    "createdBy" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "age" INTEGER,
    "registrationSource" INTEGER NOT NULL DEFAULT 0,
    "yearOfBirth" INTEGER,
    "admissionDate" TIMESTAMP(3),
    "cancerDiagnosisId" TEXT,
    "dobType" TEXT,
    "enrollmentDate" TIMESTAMP(3),
    "outcome" TEXT,
    "referredFromFacilityId" TEXT,
    "status" TEXT,
    "dateOfDeath" TEXT,
    "emrPatientId" TEXT,
    "facilityId" TEXT,
    "freeTextDiagnosis" TEXT,
    "hospitalisedId" TEXT,
    "otherPainMedicine" TEXT,
    "painMedicine" TEXT,
    "painScore" TEXT,
    "placeOfDeath" TEXT,
    "selectedFacilityType" TEXT,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PatientVisit" (
    "id" TEXT NOT NULL,
    "visit_type" "public"."VisitType" NOT NULL,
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

-- CreateTable
CREATE TABLE "public"."Medicine" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,

    CONSTRAINT "Medicine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TraditionalMedicine" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TraditionalMedicine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Symptom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Symptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TerminalSymptom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TerminalSymptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Diagnosis" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Diagnosis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DiagnosisStage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiagnosisStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PainSeverity" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "min_value" INTEGER NOT NULL,
    "max_value" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PainSeverity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Frequencies" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Frequencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PatientEnrollment" (
    "id" TEXT NOT NULL,
    "enrollmentType" "public"."EnrollmentType" NOT NULL,
    "transferIn" BOOLEAN NOT NULL,
    "registrationYear" TEXT NOT NULL,
    "primaryDiagnosis" TEXT NOT NULL,
    "diagnosisDate" TIMESTAMP(3) NOT NULL,
    "diagnosisStage" TEXT,
    "secondaryDiagnoses" TEXT[],
    "ecogScale" INTEGER,
    "patientId" TEXT NOT NULL,
    "facilityId" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "ppsScale" INTEGER,
    "isSelfReferred" BOOLEAN NOT NULL DEFAULT false,
    "notReferred" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "PatientEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SupportProvider" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PsychosocialSupportType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PsychosocialSupportType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TransportationMode" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransportationMode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Occupation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Occupation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."interventions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interventions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PatientPalliativeCare" (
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
    "safari_concept_scale" TEXT,

    CONSTRAINT "PatientPalliativeCare_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "public"."PatientFacilityMembership" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    "start_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_at" TIMESTAMP(3),
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PatientFacilityMembership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToIntervention" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToIntervention_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToMedicine" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToMedicine_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_GoalOfCareToTreatment" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalOfCareToTreatment_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Facility_code_key" ON "public"."Facility"("code");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "public"."PasswordReset"("token");

-- CreateIndex
CREATE UNIQUE INDEX "patient_id_number_unique" ON "public"."Patient"("idNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_passport_number_unique" ON "public"."Patient"("passportNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_application_number_unique" ON "public"."Patient"("applicationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "patient_refugee_number_unique" ON "public"."Patient"("refugeeNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_ubuntuHealthId_key" ON "public"."Patient"("ubuntuHealthId");

-- CreateIndex
CREATE UNIQUE INDEX "TraditionalMedicine_name_key" ON "public"."TraditionalMedicine"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Symptom_name_key" ON "public"."Symptom"("name");

-- CreateIndex
CREATE UNIQUE INDEX "TerminalSymptom_name_key" ON "public"."TerminalSymptom"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Diagnosis_code_key" ON "public"."Diagnosis"("code");

-- CreateIndex
CREATE UNIQUE INDEX "DiagnosisStage_name_key" ON "public"."DiagnosisStage"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PainSeverity_code_key" ON "public"."PainSeverity"("code");

-- CreateIndex
CREATE UNIQUE INDEX "PainSeverity_name_key" ON "public"."PainSeverity"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Frequencies_code_key" ON "public"."Frequencies"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Frequencies_name_key" ON "public"."Frequencies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PatientEnrollment_patientId_key" ON "public"."PatientEnrollment"("patientId");

-- CreateIndex
CREATE UNIQUE INDEX "SupportProvider_name_key" ON "public"."SupportProvider"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PsychosocialSupportType_name_key" ON "public"."PsychosocialSupportType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "TransportationMode_name_key" ON "public"."TransportationMode"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Occupation_name_key" ON "public"."Occupation"("name");

-- CreateIndex
CREATE UNIQUE INDEX "interventions_name_key" ON "public"."interventions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PatientPalliativeCare_patient_id_key" ON "public"."PatientPalliativeCare"("patient_id");

-- CreateIndex
CREATE UNIQUE INDEX "GoalOfCare_name_key" ON "public"."GoalOfCare"("name");

-- CreateIndex
CREATE UNIQUE INDEX "treatments_name_key" ON "public"."treatments"("name");

-- CreateIndex
CREATE INDEX "PatientGoalOfCare_patientId_start_date_idx" ON "public"."PatientGoalOfCare"("patientId", "start_date");

-- CreateIndex
CREATE INDEX "PatientTransfer_fromFacilityId_status_idx" ON "public"."PatientTransfer"("fromFacilityId", "status");

-- CreateIndex
CREATE INDEX "PatientTransfer_toFacilityId_status_idx" ON "public"."PatientTransfer"("toFacilityId", "status");

-- CreateIndex
CREATE INDEX "PatientFacilityMembership_patientId_idx" ON "public"."PatientFacilityMembership"("patientId");

-- CreateIndex
CREATE INDEX "PatientFacilityMembership_facilityId_idx" ON "public"."PatientFacilityMembership"("facilityId");

-- CreateIndex
CREATE INDEX "_GoalOfCareToIntervention_B_index" ON "public"."_GoalOfCareToIntervention"("B");

-- CreateIndex
CREATE INDEX "_GoalOfCareToMedicine_B_index" ON "public"."_GoalOfCareToMedicine"("B");

-- CreateIndex
CREATE INDEX "_GoalOfCareToTreatment_B_index" ON "public"."_GoalOfCareToTreatment"("B");

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "public"."Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PasswordReset" ADD CONSTRAINT "PasswordReset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_cancerDiagnosisId_fkey" FOREIGN KEY ("cancerDiagnosisId") REFERENCES "public"."Diagnosis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "public"."Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Patient" ADD CONSTRAINT "Patient_referredFromFacilityId_fkey" FOREIGN KEY ("referredFromFacilityId") REFERENCES "public"."Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientVisit" ADD CONSTRAINT "PatientVisit_attending_user_id_fkey" FOREIGN KEY ("attending_user_id") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientVisit" ADD CONSTRAINT "PatientVisit_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientEnrollment" ADD CONSTRAINT "PatientEnrollment_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientEnrollment" ADD CONSTRAINT "PatientEnrollment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientPalliativeCare" ADD CONSTRAINT "PatientPalliativeCare_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."GoalOfCare"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientGoalOfCare" ADD CONSTRAINT "PatientGoalOfCare_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_fromFacilityId_fkey" FOREIGN KEY ("fromFacilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientTransfer" ADD CONSTRAINT "PatientTransfer_toFacilityId_fkey" FOREIGN KEY ("toFacilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientFacilityMembership" ADD CONSTRAINT "PatientFacilityMembership_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PatientFacilityMembership" ADD CONSTRAINT "PatientFacilityMembership_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "public"."Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToIntervention" ADD CONSTRAINT "_GoalOfCareToIntervention_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToIntervention" ADD CONSTRAINT "_GoalOfCareToIntervention_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."interventions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToMedicine" ADD CONSTRAINT "_GoalOfCareToMedicine_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToMedicine" ADD CONSTRAINT "_GoalOfCareToMedicine_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."Medicine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToTreatment" ADD CONSTRAINT "_GoalOfCareToTreatment_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."GoalOfCare"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_GoalOfCareToTreatment" ADD CONSTRAINT "_GoalOfCareToTreatment_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."treatments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

