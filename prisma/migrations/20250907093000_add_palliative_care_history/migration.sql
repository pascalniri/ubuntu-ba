-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create palliative care history table
CREATE TABLE "PatientPalliativeCareHistory" (
  "id" TEXT NOT NULL DEFAULT (gen_random_uuid())::text,
  "patientId" TEXT NOT NULL,
  "snapshot" JSONB NOT NULL,
  "changed_by" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PatientPalliativeCareHistory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PatientPalliativeCareHistory_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Index for faster lookups
CREATE INDEX "PatientPalliativeCareHistory_patientId_created_at_idx" ON "PatientPalliativeCareHistory"("patientId", "created_at" DESC);
