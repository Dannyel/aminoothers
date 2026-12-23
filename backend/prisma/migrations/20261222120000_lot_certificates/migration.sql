-- Fase 2-B: certificados de análisis (COA) por lote. Solo agrega: un valor de
-- enumeración (sin usarlo en esta migración) y una tabla nueva.

-- AlterEnum
ALTER TYPE "file_purpose" ADD VALUE 'COA';

-- CreateTable
CREATE TABLE "lot_certificates" (
    "id" UUID NOT NULL,
    "lot_id" UUID NOT NULL,
    "file_id" UUID NOT NULL,
    "laboratory" VARCHAR(150) NOT NULL,
    "purity_percent" DECIMAL(5,2),
    "analyzed_at" DATE NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMPTZ(3),
    "uploaded_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "lot_certificates_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "lot_certificates_purity_range" CHECK ("purity_percent" IS NULL OR ("purity_percent" > 0 AND "purity_percent" <= 100)),
    CONSTRAINT "lot_certificates_published_at" CHECK (NOT "is_published" OR "published_at" IS NOT NULL)
);

-- CreateIndex
CREATE UNIQUE INDEX "lot_certificates_lot_id_key" ON "lot_certificates"("lot_id");

-- CreateIndex
CREATE UNIQUE INDEX "lot_certificates_file_id_key" ON "lot_certificates"("file_id");

-- AddForeignKey
ALTER TABLE "lot_certificates" ADD CONSTRAINT "lot_certificates_lot_id_fkey" FOREIGN KEY ("lot_id") REFERENCES "lots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lot_certificates" ADD CONSTRAINT "lot_certificates_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "files"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
