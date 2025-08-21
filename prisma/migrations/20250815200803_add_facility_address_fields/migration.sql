-- AlterTable
ALTER TABLE "public"."Facility" ADD COLUMN     "cell" TEXT,
ADD COLUMN     "district" TEXT,
ADD COLUMN     "sector" TEXT,
ADD COLUMN     "village" TEXT,
ALTER COLUMN "province" DROP NOT NULL;
