-- Los precios de la tienda están en dólares estadounidenses (decisión de la usuaria, 2026-12-06).
-- Los importes no cambian: siempre fueron dólares; solo la moneda registrada era GTQ.
ALTER TABLE "orders" ALTER COLUMN "currency" SET DEFAULT 'USD';
ALTER TABLE "payments" ALTER COLUMN "currency" SET DEFAULT 'USD';
ALTER TABLE "bank_accounts" ALTER COLUMN "currency" SET DEFAULT 'USD';
ALTER TABLE "invoices" ALTER COLUMN "currency" SET DEFAULT 'USD';

UPDATE "orders" SET "currency" = 'USD' WHERE "currency" = 'GTQ';
UPDATE "payments" SET "currency" = 'USD' WHERE "currency" = 'GTQ';
UPDATE "bank_accounts" SET "currency" = 'USD' WHERE "currency" = 'GTQ';
UPDATE "invoices" SET "currency" = 'USD' WHERE "currency" = 'GTQ';
