/*
  Warnings:

  - You are about to drop the column `category` on the `interventions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Medicine" ADD COLUMN     "description" TEXT;

-- AlterTable
ALTER TABLE "public"."interventions" DROP COLUMN "category";
