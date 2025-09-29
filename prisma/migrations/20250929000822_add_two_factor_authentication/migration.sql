-- CreateEnum
CREATE TYPE "public"."TwoFactorType" AS ENUM ('EMAIL_VERIFICATION', 'APP_VERIFICATION');

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "backup_codes" TEXT[],
ADD COLUMN     "two_factor_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "two_factor_secret" TEXT;

-- CreateTable
CREATE TABLE "public"."TwoFactorToken" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "type" "public"."TwoFactorType" NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TwoFactorToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TwoFactorToken_token_key" ON "public"."TwoFactorToken"("token");

-- CreateIndex
CREATE INDEX "TwoFactorToken_user_id_idx" ON "public"."TwoFactorToken"("user_id");

-- CreateIndex
CREATE INDEX "TwoFactorToken_token_idx" ON "public"."TwoFactorToken"("token");

-- AddForeignKey
ALTER TABLE "public"."TwoFactorToken" ADD CONSTRAINT "TwoFactorToken_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
