-- CreateEnum
CREATE TYPE "public"."RecipientType" AS ENUM ('individual', 'organization');

-- CreateEnum
CREATE TYPE "public"."DonorType" AS ENUM ('individual', 'organization');

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('admin', 'donor', 'recipient');

-- CreateEnum
CREATE TYPE "public"."DonationType" AS ENUM ('money');

-- CreateEnum
CREATE TYPE "public"."DonationStatus" AS ENUM ('pending', 'approved', 'in_progress', 'completed', 'rejected');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('unpaid', 'paid', 'failed');

-- CreateEnum
CREATE TYPE "public"."Rating" AS ENUM ('ONE', 'TWO', 'THREE', 'FOUR', 'FIVE');

-- CreateTable
CREATE TABLE "public"."USER" (
    "user_id" BIGSERIAL NOT NULL,
    "user_code" VARCHAR(20) NOT NULL,
    "user_name" VARCHAR(100) NOT NULL,
    "user_email" VARCHAR(100) NOT NULL,
    "user_password" VARCHAR(255) NOT NULL,
    "role" "public"."Role" NOT NULL,
    "phone_number" VARCHAR(20),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "USER_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "public"."RECIPIENT" (
    "recipient_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "recipient_code" VARCHAR(20) NOT NULL,
    "recipient_name" VARCHAR(100) NOT NULL,
    "recipient_address" VARCHAR(200) NOT NULL,
    "recipient_phone_number" VARCHAR(20),
    "recipient_email" VARCHAR(100),
    "recipient_type" "public"."RecipientType" NOT NULL DEFAULT 'individual',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "verified_at" TIMESTAMP(3),
    "photo_url" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RECIPIENT_pkey" PRIMARY KEY ("recipient_id")
);

-- CreateTable
CREATE TABLE "public"."RECIPIENT_BANK" (
    "recipient_bank_id" BIGSERIAL NOT NULL,
    "recipient_id" BIGINT NOT NULL,
    "bank_account_number" VARCHAR(50) NOT NULL,
    "account_holder_name" VARCHAR(100) NOT NULL,
    "ref_bank_id" BIGINT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RECIPIENT_BANK_pkey" PRIMARY KEY ("recipient_bank_id")
);

-- CreateTable
CREATE TABLE "public"."DONOR" (
    "donor_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "donor_code" VARCHAR(20) NOT NULL,
    "donor_name" VARCHAR(100) NOT NULL,
    "donor_email" VARCHAR(100),
    "donor_phone" VARCHAR(20),
    "donor_type" "public"."DonorType" NOT NULL DEFAULT 'individual',
    "is_anonymous" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DONOR_pkey" PRIMARY KEY ("donor_id")
);

-- CreateTable
CREATE TABLE "public"."DONOR_BANK" (
    "donor_bank_id" BIGSERIAL NOT NULL,
    "donor_id" BIGINT NOT NULL,
    "bank_account_number" VARCHAR(50) NOT NULL,
    "account_holder_name" VARCHAR(100) NOT NULL,
    "ref_bank_id" BIGINT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DONOR_BANK_pkey" PRIMARY KEY ("donor_bank_id")
);

-- CreateTable
CREATE TABLE "public"."DONATION" (
    "donation_id" BIGSERIAL NOT NULL,
    "donation_code" VARCHAR(20) NOT NULL,
    "donor_id" BIGINT NOT NULL,
    "recipient_id" BIGINT,
    "donation_type" "public"."DonationType" NOT NULL,
    "donation_name" VARCHAR(100) NOT NULL,
    "donation_description" TEXT,
    "donation_status" "public"."DonationStatus" NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DONATION_pkey" PRIMARY KEY ("donation_id")
);

-- CreateTable
CREATE TABLE "public"."DONATION_MONEY" (
    "donation_money_id" BIGSERIAL NOT NULL,
    "donation_id" BIGINT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "payment_method" VARCHAR(50),
    "transaction_reference" VARCHAR(100),
    "payment_status" "public"."PaymentStatus" NOT NULL DEFAULT 'unpaid',

    CONSTRAINT "DONATION_MONEY_pkey" PRIMARY KEY ("donation_money_id")
);

-- CreateTable
CREATE TABLE "public"."DONATION_LOG" (
    "donation_log_id" BIGSERIAL NOT NULL,
    "donation_id" BIGINT NOT NULL,
    "old_status" VARCHAR(50),
    "new_status" VARCHAR(50) NOT NULL,
    "changed_by_user_id" BIGINT NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "DONATION_LOG_pkey" PRIMARY KEY ("donation_log_id")
);

-- CreateTable
CREATE TABLE "public"."FEEDBACK" (
    "feedback_id" BIGSERIAL NOT NULL,
    "donation_id" BIGINT NOT NULL,
    "user_id" BIGINT NOT NULL,
    "rating" "public"."Rating" NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FEEDBACK_pkey" PRIMARY KEY ("feedback_id")
);

-- CreateTable
CREATE TABLE "public"."MASTER_SEQUENCE" (
    "master_sequence_id" BIGSERIAL NOT NULL,
    "sequence_prefix" VARCHAR(20) NOT NULL,
    "last_number" INTEGER NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MASTER_SEQUENCE_pkey" PRIMARY KEY ("master_sequence_id")
);

-- CreateTable
CREATE TABLE "public"."BLACKLIST" (
    "blacklist_id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "reason" TEXT NOT NULL,
    "blacklisted_by" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expired_at" TIMESTAMP(3),

    CONSTRAINT "BLACKLIST_pkey" PRIMARY KEY ("blacklist_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "USER_user_code_key" ON "public"."USER"("user_code");

-- CreateIndex
CREATE UNIQUE INDEX "USER_user_email_key" ON "public"."USER"("user_email");

-- CreateIndex
CREATE UNIQUE INDEX "RECIPIENT_recipient_code_key" ON "public"."RECIPIENT"("recipient_code");

-- CreateIndex
CREATE UNIQUE INDEX "DONOR_donor_code_key" ON "public"."DONOR"("donor_code");

-- CreateIndex
CREATE UNIQUE INDEX "DONATION_donation_code_key" ON "public"."DONATION"("donation_code");

-- CreateIndex
CREATE UNIQUE INDEX "DONATION_MONEY_donation_id_key" ON "public"."DONATION_MONEY"("donation_id");

-- AddForeignKey
ALTER TABLE "public"."RECIPIENT" ADD CONSTRAINT "RECIPIENT_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RECIPIENT_BANK" ADD CONSTRAINT "RECIPIENT_BANK_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "public"."RECIPIENT"("recipient_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONOR" ADD CONSTRAINT "DONOR_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONOR_BANK" ADD CONSTRAINT "DONOR_BANK_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "public"."DONOR"("donor_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONATION" ADD CONSTRAINT "DONATION_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "public"."DONOR"("donor_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONATION" ADD CONSTRAINT "DONATION_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "public"."RECIPIENT"("recipient_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONATION_MONEY" ADD CONSTRAINT "DONATION_MONEY_donation_id_fkey" FOREIGN KEY ("donation_id") REFERENCES "public"."DONATION"("donation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONATION_LOG" ADD CONSTRAINT "DONATION_LOG_donation_id_fkey" FOREIGN KEY ("donation_id") REFERENCES "public"."DONATION"("donation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DONATION_LOG" ADD CONSTRAINT "DONATION_LOG_changed_by_user_id_fkey" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FEEDBACK" ADD CONSTRAINT "FEEDBACK_donation_id_fkey" FOREIGN KEY ("donation_id") REFERENCES "public"."DONATION"("donation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FEEDBACK" ADD CONSTRAINT "FEEDBACK_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BLACKLIST" ADD CONSTRAINT "BLACKLIST_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BLACKLIST" ADD CONSTRAINT "BLACKLIST_blacklisted_by_fkey" FOREIGN KEY ("blacklisted_by") REFERENCES "public"."USER"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
