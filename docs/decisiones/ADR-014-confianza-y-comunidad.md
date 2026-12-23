# ADR-014 · Confianza y comunidad sin foros

- Fecha: 2026-12-20
- Estado: aprobada; se implementa por fases (ver [plan](../fase-2/plan-confianza-y-comunidad.md))

**Contexto.** La tienda busca que los clientes interactúen con la página más allá de comprar, pero sin foros ni blog, que exigen tiempo de moderación y redacción. Todo debe respetar el aviso de uso exclusivo en investigación de laboratorio.

## D24 · Calculadora de reconstitución en el navegador (Fase A, implementada)

- El cálculo corre en el navegador, sin backend, base de datos ni dependencias.
- Resultados en unidades de laboratorio: mg/mL, µg/mL, µL y mL.
- **Vista gráfica:** una jeringa graduada **en mL** (0.3, 0.5 o 1 mL, elegida automáticamente o a mano) se llena con el volumen a extraer. No se ofrecen «unidades de jeringa de insulina», porque implican inyección en personas.
- **Entradas:** péptido del catálogo (opcional, precarga los mg del vial), mg del vial, mL de solvente y cantidad por alícuota (µg o mg), con botones de valores comunes y campo libre.
- El selector se arma con el catálogo público (`/store/products`). Si el catálogo falla, la calculadora sigue funcionando con valores a mano.
- La página lleva el aviso de uso exclusivo en laboratorio.
- La ficha del producto precarga los mg solo si la concentración es una cantidad simple. Si es combinada, por volumen o en otra unidad, no adivina.

## D25 · Certificados de análisis por lote, públicos y opcionales (Fase B, implementada)

- Un COA por lote, en PDF, con laboratorio, pureza y fecha de análisis.
- Se publica a mano; un COA sin publicar no es visible.
- El verificador público solo expone datos no sensibles (producto, fechas, estado público y COA) y tiene un límite de consultas propio, para que no se puedan recorrer todos los lotes.
- **Implementación:**
  - **Datos:** tabla `lot_certificates` y valor `COA` en `file_purpose`.
  - **El PDF se guarda privado.** La tienda lo sirve por `GET /store/certificates/:id/file` (con caché de 5 minutos) solo mientras está publicado y el lote no está en cuarentena ni bloqueado. No usa `/files/:id`, cuya caché es permanente.
  - **Estado público:** vigente, vencido (vencimiento anterior a hoy, igual que en el inventario) o retirado. Los lotes en cuarentena o bloqueados responden como si no existieran.
  - **Búsqueda:** sin distinguir mayúsculas; puede devolver varios productos con el mismo número de lote.
  - **Límite de consultas:** reutiliza el de autenticación (`AUTH_THROTTLE_LIMIT` por IP y minuto).
  - **Permisos:** subir, publicar, retirar o borrar requiere `inventory.certificates` (Administrador y Regente farmacéutico). Consultar requiere `inventory.read`. Todo queda en la auditoría.
  - **Reemplazar el PDF lo despublica** y borra el anterior.
  - **Tienda:** página `/verificar-lote`; pestaña «Certificados de análisis» y línea con la pureza en la ficha del producto; enlace en el pie de página.

## D26 · Alertas de reabastecimiento solo para clientes con cuenta (Fase C)

- Solo clientes con sesión: así no hace falta doble confirmación de correo y se evita el spam.
- Las detecta un barrido periódico, no los flujos de inventario, para no tocar recepciones, devoluciones ni ajustes.
- Cada alerta se envía una sola vez.

## D27 · Reseñas de compra verificada con aprobación previa (Fase D)

- Solo opina quien recibió el producto (pedido `DELIVERED`).
- **Toda reseña nace pendiente y se publica solo al aprobarla en el panel.** Así se evita publicar contenido sobre uso en personas, un riesgo legal y con los procesadores de pago.
- Los reportes y el ocultamiento con 3 reportes cubren las reseñas ya publicadas.
