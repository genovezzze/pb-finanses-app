-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'gramatvedis', 'klients');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('sanemts', 'atpazits', 'neskaidrs', 'iespejams_duplikats', 'gatavs_importam', 'apstiprinats', 'noraidits');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('rekins', 'kreditrekins', 'pavadzime', 'ligums', 'cits');

-- CreateEnum
CREATE TYPE "DocumentDirection" AS ENUM ('debitors', 'kreditors');

-- CreateTable
CREATE TABLE "users_profiles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "reg_number" TEXT NOT NULL,
    "vat_number" TEXT NOT NULL,
    "assigned_accountant_id" TEXT NOT NULL,
    "assigned_accountant_name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "reg_number" TEXT NOT NULL,
    "vat_number" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "client_name" TEXT NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "direction" "DocumentDirection" NOT NULL,
    "document_number" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "receiver" TEXT NOT NULL,
    "reg_number" TEXT NOT NULL,
    "vat_number" TEXT NOT NULL,
    "amount_without_vat" DOUBLE PRECISION NOT NULL,
    "vat_amount" DOUBLE PRECISION NOT NULL,
    "total_amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "status" "DocumentStatus" NOT NULL DEFAULT 'sanemts',
    "assigned_accountant_id" TEXT NOT NULL,
    "assigned_accountant_name" TEXT NOT NULL,
    "notes" TEXT,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_fields" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "field_name" TEXT NOT NULL,
    "field_value" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_status_history" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "old_status" "DocumentStatus",
    "new_status" "DocumentStatus" NOT NULL,
    "changed_by_id" TEXT NOT NULL,
    "changed_by_name" TEXT NOT NULL,
    "comment" TEXT,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_profiles_email_key" ON "users_profiles"("email");

-- CreateIndex
CREATE UNIQUE INDEX "clients_reg_number_key" ON "clients"("reg_number");

-- CreateIndex
CREATE UNIQUE INDEX "companies_reg_number_key" ON "companies"("reg_number");

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_assigned_accountant_id_fkey" FOREIGN KEY ("assigned_accountant_id") REFERENCES "users_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_fields" ADD CONSTRAINT "document_fields_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_status_history" ADD CONSTRAINT "document_status_history_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_status_history" ADD CONSTRAINT "document_status_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
