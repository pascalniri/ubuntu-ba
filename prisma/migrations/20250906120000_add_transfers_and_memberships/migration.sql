-- This migration contains only today's additions: enums, PatientTransfer, PatientFacilityMembership, and related indexes/FKs
-- Safe to apply on a database that already has prior tables.

-- Enums
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TransferStatus') THEN
        CREATE TYPE "TransferStatus" AS ENUM ('REQUESTED', 'ACCEPTED', 'DECLINED', 'CANCELLED');
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'UrgencyLevel') THEN
        CREATE TYPE "UrgencyLevel" AS ENUM ('ROUTINE', 'URGENT', 'EMERGENCY');
    END IF;
END $$;

-- PatientTransfer table
CREATE TABLE IF NOT EXISTS "PatientTransfer" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "fromFacilityId" TEXT NOT NULL,
    "toFacilityId" TEXT NOT NULL,
    "status" "TransferStatus" NOT NULL DEFAULT 'REQUESTED',
    "reason" TEXT,
    "notes" TEXT,
    "urgency" "UrgencyLevel" NOT NULL DEFAULT 'ROUTINE',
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

-- PatientFacilityMembership table
CREATE TABLE IF NOT EXISTS "PatientFacilityMembership" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "facilityId" TEXT NOT NULL,
    "start_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_at" TIMESTAMP(3),
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "PatientFacilityMembership_pkey" PRIMARY KEY ("id")
);

-- Indexes (create if not exists)
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'PatientTransfer_fromFacilityId_status_idx'
    ) THEN
        CREATE INDEX "PatientTransfer_fromFacilityId_status_idx" ON "PatientTransfer"("fromFacilityId", "status");
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'PatientTransfer_toFacilityId_status_idx'
    ) THEN
        CREATE INDEX "PatientTransfer_toFacilityId_status_idx" ON "PatientTransfer"("toFacilityId", "status");
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'PatientFacilityMembership_patientId_idx'
    ) THEN
        CREATE INDEX "PatientFacilityMembership_patientId_idx" ON "PatientFacilityMembership"("patientId");
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'PatientFacilityMembership_facilityId_idx'
    ) THEN
        CREATE INDEX "PatientFacilityMembership_facilityId_idx" ON "PatientFacilityMembership"("facilityId");
    END IF;
END $$;

-- Foreign keys (add if not exists)
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'PatientTransfer_fromFacilityId_fkey'
    ) THEN
        ALTER TABLE "PatientTransfer" ADD CONSTRAINT "PatientTransfer_fromFacilityId_fkey" FOREIGN KEY ("fromFacilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'PatientTransfer_patientId_fkey'
    ) THEN
        ALTER TABLE "PatientTransfer" ADD CONSTRAINT "PatientTransfer_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'PatientTransfer_toFacilityId_fkey'
    ) THEN
        ALTER TABLE "PatientTransfer" ADD CONSTRAINT "PatientTransfer_toFacilityId_fkey" FOREIGN KEY ("toFacilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'PatientFacilityMembership_patientId_fkey'
    ) THEN
        ALTER TABLE "PatientFacilityMembership" ADD CONSTRAINT "PatientFacilityMembership_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'PatientFacilityMembership_facilityId_fkey'
    ) THEN
        ALTER TABLE "PatientFacilityMembership" ADD CONSTRAINT "PatientFacilityMembership_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;
