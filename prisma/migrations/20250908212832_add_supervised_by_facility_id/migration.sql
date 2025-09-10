-- AlterTable
ALTER TABLE "public"."Facility" ADD COLUMN     "supervisedByFacilityId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."Facility" ADD CONSTRAINT "Facility_supervisedByFacilityId_fkey" FOREIGN KEY ("supervisedByFacilityId") REFERENCES "public"."Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
