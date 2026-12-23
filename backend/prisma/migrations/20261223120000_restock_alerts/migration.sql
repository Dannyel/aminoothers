-- Fase 2-C: alertas de reabastecimiento. Solo agrega: un valor de enumeración
-- (sin usarlo en esta migración) y una tabla nueva.

-- AlterEnum
ALTER TYPE "notification_type" ADD VALUE 'RESTOCK_AVAILABLE';

-- CreateTable
CREATE TABLE "restock_alerts" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notified_at" TIMESTAMPTZ(3),

    CONSTRAINT "restock_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "restock_alerts_product_id_notified_at_idx" ON "restock_alerts"("product_id", "notified_at");

-- CreateIndex
CREATE INDEX "restock_alerts_customer_id_notified_at_idx" ON "restock_alerts"("customer_id", "notified_at");

-- AddForeignKey
ALTER TABLE "restock_alerts" ADD CONSTRAINT "restock_alerts_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "restock_alerts" ADD CONSTRAINT "restock_alerts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- SQL propio: una sola alerta pendiente por cliente y producto.
CREATE UNIQUE INDEX "restock_alerts_pending_key" ON "restock_alerts"("product_id", "customer_id") WHERE "notified_at" IS NULL;
