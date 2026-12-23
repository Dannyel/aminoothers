# ADR-011 · Interfaz en inglés y español

- Fecha: 2026-12-05
- Estado: aprobada

## D21 · Dos idiomas, inglés por defecto (decisión del usuario)

La tienda y el panel administrativo se muestran en **inglés** o **español**. El idioma por defecto es el inglés. Se cambia con el selector **EN | ES** de la esquina superior derecha:

- en la tienda, en el encabezado;
- en el panel, en la barra superior;
- en el acceso al panel, sobre la tarjeta de inicio de sesión.

Alcance acordado con el usuario:

- **Se traduce** todo el texto de la interfaz: menús, formularios, mensajes, estados, títulos y encabezados del CSV de reportes. También se adaptan las fechas al idioma: «1 mar 2027» o «Mar 1, 2027».
- **No se traduce** el contenido guardado en la base de datos: nombres y descripciones de productos, categorías y promociones, y los textos de Configuración (aviso regulatorio, horario). Se muestra tal como se escribió.
- **Sigue en español**: los mensajes de error que devuelve la API (validaciones de NestJS). Traducirlos implicaría cambiar el backend y queda fuera de este alcance.
- **Correos** (actualizado el 2026-12-23, decisión del usuario):
  - **En inglés**, los que reciben los clientes: verificación de correo, pedido recibido, cambios de estado del pedido y aviso de existencias.
  - **En español**, los del personal: invitación al panel, comprobante por verificar y resumen de inventario.
  - **Según el tipo de usuario** (inglés para clientes, español para el personal), los que reciben ambos: restablecer contraseña, contraseña cambiada, doble factor restablecido e intento de registro con un correo existente. Lo decide `mailLangFor()` en `auth-mails.ts`.
  - **No se traducen** los motivos que escribe el personal (rechazo de comprobante, cancelación): se muestran tal como se escribieron. Solo el motivo automático «Cancelado por el cliente» se muestra en inglés.
  - Antes de este cambio, todos los correos salían en español.
- **Se mantienen igual en los dos idiomas:**
  - la moneda (dólares estadounidenses, `$1,234.50`; ver D22 en [ADR-012](ADR-012-moneda.md));
  - los prefijos de los documentos (`PED-`, `CI-`, `OC-`, `DEV-`), para que cliente y personal hablen del mismo número;
  - las rutas de la tienda (`/productos`, `/carrito`…).

## Cómo funciona

Es un mecanismo propio, sin dependencias nuevas (`src/lib/i18n.ts`):

1. **Cookie `lang`** (`en` o `es`, un año). `hooks.server.ts` la lee y guarda el idioma en `locals.locale`. Cualquier otro valor cuenta como inglés. `hooks.server.ts` también escribe `<html lang>` (`%lang%` en `app.html`).
2. **El layout raíz** devuelve `locale` en `page.data`, para que el navegador use el mismo idioma que el servidor.
3. **Cada texto se escribe en los dos idiomas donde se usa**, `t('Texto en español', 'Text in English')`, sin archivos de claves:
   - En el servidor (cargas y acciones), `t()` toma el idioma de la petición en curso con `getRequestEvent()`.
   - En el navegador, `t()` lo toma de `page.data.locale`.
4. **Tablas de etiquetas** (`labels.ts`): `bilingual()` crea objetos que se leen como un `Record` normal, con `ORDER_STATUS_LABELS[status]`. Cada lectura devuelve el texto en el idioma activo.
5. **Menú del panel y catálogos simples**: los textos son *getters*, así se leen en el idioma de la petición.
6. **Mensajes de éxito definidos fuera de una petición**: las acciones del pedido y las transiciones de la orden de compra los guardan como `[español, inglés]` y los traducen al responder.
7. **El selector** es un formulario `POST /idioma`:
   - funciona sin JavaScript;
   - guarda la cookie y vuelve a la misma página;
   - la ruta de regreso pasa por `safeRedirectPath`, para evitar redirecciones abiertas.

## Alternativas descartadas

- **Una librería de i18n** (Paraglide, svelte-i18n): sería una dependencia nueva, con su paso de compilación o sus archivos de mensajes. Para dos idiomas fijos no se justificaba.
- **El idioma en la URL** (`/en/...`): obligaba a reestructurar todas las rutas y los enlaces. La cookie no cambia la arquitectura.
- **Detectar el idioma del navegador**: se descartó porque el usuario pidió explícitamente el inglés por defecto.

## Agregar un texto nuevo

Escríbalo con `t('español', 'English')`, en el componente o en la acción que lo muestra. Si es una etiqueta de un estado o un tipo, agréguelo a la tabla de `labels.ts` correspondiente, como `[español, inglés]`. No guarde el resultado de `t()` en una constante de módulo: se evaluaría una sola vez y quedaría en el idioma de la primera petición.
