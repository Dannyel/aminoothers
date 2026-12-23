# Fase 2 · Confianza y comunidad (plan aprobado)

- Fecha de aprobación: 2026-12-20
- Decisiones: [ADR-014](../decisiones/ADR-014-confianza-y-comunidad.md) (D24 a D27)

Tres funcionalidades que suman interacción sin foros ni blog, y sin afectar lo existente. Todas respetan el marco «solo investigación de laboratorio»: no se publican dosis, protocolos ni testimonios de efectos en personas.

## Reglas para no romper lo actual

- **Solo cambios aditivos.**
  - Tablas nuevas y valores nuevos en enumeraciones; no se modifican columnas existentes.
  - Esto cumple la regla 5 de [migraciones.md](../migraciones.md).
- **Endpoints existentes sin cambios.** Las respuestas solo suman campos.
- **Una fase por despliegue**, con el CI completo (lint, tipos, unitarias, e2e) antes de que Railway despliegue.
- **Sin dependencias nuevas.** Se reutilizan `FilesService`, la bandeja de correos (`enqueueNotification`) y el patrón de barridos periódicos de `reservation-expiry.service.ts`.

## Fases

| Fase | Contenido | Estado |
|---|---|---|
| A | **Calculadora de reconstitución** (solo frontend) | ✅ Implementada |
| B | **Verificador de lote + certificados de análisis (COA)** | ✅ Implementada |
| C | **Alertas de reabastecimiento** (solo clientes con cuenta) | ✅ Implementada |
| D | **Reseñas de compra verificada** (con aprobación previa) | Pendiente |

### A · Calculadora de reconstitución

- **Lógica:** `frontend/src/lib/reconstitution.ts`, con funciones puras y pruebas en `reconstitution.spec.ts`.
- **Página:** `/herramientas/reconstitucion`.
  - Pasos: péptido del catálogo (opcional), mg del vial, mL de solvente, cantidad por alícuota y capacidad de la jeringa, con botones de valores comunes.
  - Calcula la concentración (mg/mL, µg/mL), el volumen por alícuota (mL, µL) y las alícuotas completas por vial.
  - Dibuja una jeringa vertical graduada en mL (`SyringeGauge.svelte`) que se llena con el volumen calculado. No usa «unidades de insulina».
- **Accesos:** enlace en el pie de página y en la ficha del producto, que preselecciona el péptido (`?producto=<slug>`). También se acepta `?mg=`.

### B · Verificador de lote + COA

- **Base de datos:** valor `COA` en `file_purpose`; tabla `lot_certificates` con `lot_id` único, archivo PDF, laboratorio, pureza (0–100, opcional), fecha de análisis y estado de publicación.
- **Personal:** subir, editar, publicar y despublicar el COA desde el lote, con el permiso `inventory.certificates` y auditoría.
- **Público:** `GET /storefront/lot-verification?lot=…`, con un límite de consultas estricto.
  - Devuelve el producto, las fechas, un estado público (vigente, vencido o retirado) y el COA publicado.
  - Nunca devuelve existencias, costos ni motivos de cuarentena; los lotes en cuarentena o bloqueados no se verifican.
- **Tienda:** página `/verificar-lote` y la sección «Certificados de análisis» en la ficha del producto.
- **Empaque:** el número de lote debe ir impreso en la etiqueta del vial.

### C · Alertas de reabastecimiento

- **Base de datos:** tabla `restock_alerts`, con una sola alerta pendiente por cliente y producto; valor `RESTOCK_AVAILABLE` en `notification_type`.
- **Barrido periódico:** con bloqueo exclusivo, encola el correo con `dedupeKey` cuando vuelve a haber existencias y marca `notified_at`. Se configura con `RESTOCK_ALERT_INTERVAL_SECONDS`; 0 lo desactiva.
- **Tienda:** el botón «Avísame» en productos agotados y la lista de alertas en «Mi cuenta».

### D · Reseñas de compra verificada

- **Base de datos:** tablas `product_reviews` (calificación 1–5, comentario de hasta 1000 caracteres, estado `PENDING`, `PUBLISHED` o `HIDDEN`, una por cliente y producto) y `review_reports`.
- **Elegibilidad:** solo opina quien tiene un pedido **entregado** que contiene el producto.
- **Moderación:** toda reseña nace **pendiente** y se publica al aprobarla en el panel, con el permiso `reviews.moderate` y auditoría. El panel muestra cuántas reseñas esperan aprobación. Las reseñas publicadas se pueden reportar, y con 3 reportes se ocultan hasta revisarlas.
- **Privacidad:** en público solo se muestran el nombre y la inicial del apellido.
