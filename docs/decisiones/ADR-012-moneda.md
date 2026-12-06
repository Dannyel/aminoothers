# ADR-012 · Precios en dólares estadounidenses

- Fecha: 2026-12-06
- Estado: aprobada

## D22 · La moneda de la tienda es el dólar (decisión de la usuaria)

Los precios de los productos, y con ellos todos los importes de la tienda, están en **dólares estadounidenses (USD)**: carrito, pedidos, pagos, envíos, promociones, comprobantes, compras y reportes.

- **Formato:** `$1,234.50`, igual en inglés y en español.
  - En la interfaz lo dan `formatMoney`, y `formatUnitCost` para los costos unitarios, que conservan hasta 4 decimales.
  - En los correos lo da `money()` de `notification-templates.ts`.
- **Base de datos:** la columna `currency` de `orders`, `payments`, `bank_accounts` e `invoices` vale `USD` por defecto.
  - La migración `20261206120000_currency_usd` cambia el valor por defecto y pasa a `USD` las filas que decían `GTQ`.
  - Los importes no se convierten: siempre se capturaron en dólares, y solo la etiqueta de la moneda estaba mal.
- **Sin cambios:** el IVA, la facturación y el resto de reglas fiscales siguen como estaban. Esta decisión solo cambia la moneda en la que se expresan los importes.
