/*
  Warnings:

  - The values [HospitalDataManager,HospitalME,PeerTrainerDoctor,PeerTrainerNurse,CHWRepresentative] on the enum `UserRole` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UserRole_new" AS ENUM ('Admin', 'DataManager', 'MEOfficer', 'Doctor', 'Nurse', 'FocalPointStaff', 'CHO', 'CHOSupervisor');
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole_new" USING ("role"::text::"UserRole_new");
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";
COMMIT;

-- AlterTable
ALTER TABLE "PatientEnrollment" ADD COLUMN     "ppsScale" INTEGER,
ALTER COLUMN "ecogScale" DROP NOT NULL;
