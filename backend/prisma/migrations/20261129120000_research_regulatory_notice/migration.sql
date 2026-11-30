-- Aviso regulatorio por defecto para la tienda de péptidos de investigación.
ALTER TABLE "store_settings" ALTER COLUMN "regulatory_notice" SET DEFAULT 'Los productos de esta tienda están destinados exclusivamente a investigación de laboratorio. No son aptos para consumo humano ni veterinario.';

-- Solo se reemplaza el aviso que nadie editó (el valor por defecto anterior).
UPDATE "store_settings"
SET "regulatory_notice" = 'Los productos de esta tienda están destinados exclusivamente a investigación de laboratorio. No son aptos para consumo humano ni veterinario.'
WHERE "regulatory_notice" = 'La información de esta tienda no sustituye la consulta con un profesional de la salud.';
