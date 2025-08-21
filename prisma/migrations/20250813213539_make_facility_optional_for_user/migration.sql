-- DropForeignKey
ALTER TABLE "public"."User" DROP CONSTRAINT "User_facility_id_fkey";

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "facility_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "public"."Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
