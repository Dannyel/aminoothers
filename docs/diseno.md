# Sistema de diseño del frontend: «Tinta y cobre»

La tienda se especializa en péptidos de investigación. Se presenta como un comercio editorial de laboratorio: azul tinta sobre blanco escarcha, neutros fríos y un acento cobre. No usa verde de farmacia, cruces ni símbolos sanitarios. La paleta sale de las imágenes de referencia (viales azul tinta con detalles de cobre y vidrio esmerilado). El sitio de referencia aminoclub.com solo muestra una verificación de edad sin estilos, así que de él no se tomaron valores.

## Fundamentos

La escala `stone` de Tailwind se redefine en `src/routes/layout.css` como neutros fríos teñidos de tinta, de modo que todas las clases `stone-*` usan la paleta nueva sin reescribir componentes.

| Rol | Valor | Uso |
|---|---|---|
| Primario (`brand-700`, `stone-900`) | `#0B1B2B` tinta | Botones principales, texto fuerte, estados activos. Contraste 17:1 |
| Fondo (`canvas`) | `#F4F6F8` blanco escarcha | Fondo de página |
| Superficie (`surface`) | `#FFFFFF` | Resúmenes, menús, diálogos |
| Hundido (`sunken`) | `#E9EEF2` | Fondo de las fotos de producto |
| Noche (`night`) | `#07131F` | Portada con video y bandas oscuras |
| Neutros | escala `stone` (fría) | Texto secundario (`stone-500` o más oscuro, 4.7:1), bordes (`stone-200` y `stone-300`) |
| Acento (`accent-700`) | `#8C4F2D` cobre | **Solo** ofertas, precio rebajado, contador del carrito y avisos de pocas unidades. 6.1:1 sobre blanco. `accent-300`/`500` solo sobre tinta |
| Hielo (`ice-200`, `ice-400`) | `#C9DBE9`, `#8FB3D1` | Luces y textos sobre fondos de tinta; nunca texto sobre blanco |
| Estados | `emerald` (éxito), `amber` (aviso), `red` (error), `sky` (información) | Siempre con texto o ícono, nunca solo color |

**Tipografía:** pareja «Geometric Modern».

| Uso | Fuente | Detalle |
|---|---|---|
| Títulos | Outfit (`font-display`) | Peso 400 a 500 y espaciado negativo en los grandes |
| Texto | Work Sans (`font-sans`) | 15 px, interlineado 1.6 |
| Rótulos | Clase `.eyebrow` | 12 px en mayúsculas con espaciado amplio |
| Datos técnicos | Clase `.spec` (`font-mono`) | 11 px monoespaciada en mayúsculas: dosis, pureza, cifras de la portada |

**Escala de títulos:**

| Uso | Tamaño |
|---|---|
| Hero | 44 a 72 px |
| Título de página | 36 a 48 px |
| Sección | 30 a 36 px |
| Tarjeta | 15 px |

**Formas:**

- **Radios:** controles de 8 px; tarjetas de 16 a 24 px; bandas editoriales `rounded-panel` (28 px); botones y chips en píldora.
- **Elevación:** casi plana, con bordes de 1 px. Las sombras están teñidas de tinta. `shadow-raised` es solo para lo que flota: menús, diálogos y el panel de filtros en móvil.

**Movimiento:**

- **Transiciones:** de 150 a 300 ms, con la curva `ease-out-soft`.
- **Entrada de contenido:** `animate-fade-up`; el vial de la portada flota con `animate-float`.
- **Carga:** siluetas con `.skeleton`.
- **Preferencia del usuario:** todo se anula con `prefers-reduced-motion`.

**Espaciado:**

- **Escala:** la de Tailwind, en múltiplos de 4 px.
- **Secciones de la portada:** 96 px entre una y otra.
- **Márgenes laterales:** 16 px en móvil y 24 px en escritorio.

## Componentes

| Componente | Dónde |
|---|---|
| Botón (`primary`, `secondary`, `danger`, `ghost`; tamaños `sm`, `md`, `lg`) | `lib/components/ui/Button.svelte`; para enlaces, `.btn` con `.btn-primary` o `.btn-secondary`, y sobre fondos oscuros `.btn-light` o `.btn-ghost-light` |
| Campos, selects, casillas y archivos | Estilos base en `src/routes/layout.css`; `TextField` y `SelectField` |
| Selector de cantidad | `ui/QuantityStepper.svelte` (funciona sin JavaScript) |
| Pestañas | `ui/Tabs.svelte` (patrón WAI-ARIA, con flechas) |
| Diálogo de confirmación | `ui/ConfirmButton.svelte` (`<dialog>` nativo) |
| Desplegable | `<details>` (filtros en móvil) y `<select>` (orden) |
| Insignias y alertas | `ui/Badge.svelte`, `ui/Alert.svelte`, `store/AvailabilityBadge.svelte` |
| Tarjeta de producto y su silueta | `store/ProductCard.svelte`, `store/ProductCardSkeleton.svelte` |
| Progreso de compra | `store/CheckoutSteps.svelte` |
| Verificación de investigador | `store/ResearcherGate.svelte`: aviso de entrada a la tienda (no al panel) con dos declaraciones obligatorias: 21 años o más e investigador calificado. Se muestra en el servidor mientras falta la cookie `researcher_verified`, y la página queda `inert` detrás. Al confirmar, `POST /verificacion-investigador` guarda la cookie un año, solo si se marcaron las dos declaraciones. «Aviso completo» despliega el aviso regulatorio de Configuración |
| Selector de idioma | `ui/LanguageSwitcher.svelte`: EN \| ES, arriba a la derecha (tienda, panel y acceso al panel); `inverse` para fondos oscuros. Textos con `t()` de `lib/i18n.ts` ([ADR-011](decisiones/ADR-011-idiomas.md)) |
| Identidad | `store/BrandMark.svelte` (logotipo subido en Configuración o, si no hay, el de la marca) |
| Íconos | `ui/Icon.svelte`: trazos de Lucide (licencia ISC), sin emojis |

## Páginas de la tienda

- **Portada:**
  - hero oscuro con video ambiental de fondo y el vial de la marca;
  - beneficios, categorías, novedades, banda editorial «Claridad en cada vial» y ofertas.
- **Catálogo:**
  - filtros laterales (en móvil, un panel desplegable) y chips de filtros activos;
  - orden y paginación, con siluetas mientras carga.
- **Detalle:**
  - galería con miniaturas, precio con descuento y disponibilidad;
  - selector de cantidad y pestañas «Descripción», «Detalles» y «Uso responsable».
- **Carrito y checkout:** indicador de progreso, opciones como tarjetas seleccionables y resumen fijo.

### Límites conocidos

- **Ofertas:** la API no tiene un filtro de ofertas. La portada toma las vigentes de entre los 48 productos más recientes, que es el máximo por página.
- **Más vendidos:** no hay sección, porque la API no expone un ranking de ventas. Se decidió no ampliar la API.

## Imágenes y video de la marca

Están en `frontend/static/brand/`. Se dibujaron en VectorCraft y se terminaron en PhotoCraft; sus textos están en inglés.

- **Viales:** vidrio con refracción en los bordes y brillos suaves, tapón de goma visible por el cuello, sello de aluminio y tapa flip-off. Dentro, la pastilla liofilizada.
- **Atomizadores nasales:** vidrio ámbar con la solución y el tubo sumergido a la vista, y bomba blanca. Son más pequeños que los viales.
- **Etiquetas:** llevan el producto que contienen y se curvan con el frasco. A la derecha llevan una franja con el logotipo girado en vertical.
- **Papel mate:** los brillos del vidrio no pasan sobre las etiquetas. En `build.py` se recortan a la zona de vidrio, y en PhotoCraft se borran sobre los rectángulos de las etiquetas después de desenfocarlos.

Archivos:

- `vial-cutout.webp`: vial de BPC-157 y atomizador de Semax, con fondo transparente, para la portada.
- `vials-trio.webp`: banda editorial. Selank, TB-500, BPC-157, GHK-Cu y Semax con su reflejo en el piso.
- `vial-hero.webp`: libre para otros usos.

**Cómo se regeneran.** La fuente es `design/artwork/v3/build.py`, que escribe cada escena (`cutout`, `hero` y `lineup`) en cuatro capas SVG: `base`, `label`, `spec` y `shadow`. `scenes.json` guarda la posición de cada etiqueta.

1. Abrir cada SVG en VectorCraft y exportarlo a PNG con fondo transparente, en `~/Imágenes/amino-otter-viales/`. PhotoCraft solo lee y escribe ahí.
2. En PhotoCraft, abrir `base` y colocar encima, en este orden:
   - `shadow`, con desenfoque gaussiano de 7–11 px;
   - `label`, con `Spherize` solo horizontal (42 %) sobre el rectángulo de cada etiqueta;
   - `spec`, con desenfoque de 2–3,5 px y modo Screen al 85 %. Después del desenfoque, borrar (`edit.clear`) los rectángulos de las etiquetas para que el papel quede sin reflejo.
3. Aplanar y aplicar el filtro de revelado RAW: claridad 12, viñeta −22, grano 14. El recorte transparente no lleva este paso.
4. Exportar a WebP con calidad 88. El recorte se reduce de 2000 a 1000 px con ImageMagick.

Los WebP son imágenes fijas, no video. El movimiento de la portada se hace con CSS:

- El recorte flota (`animate-float`).
- Cada 9 s lo cruza un destello de luz (`.glass-sheen` en `layout.css`). El destello se recorta a la silueta de los frascos con la misma imagen como máscara, así que no pinta el fondo.
- Con `prefers-reduced-motion` las dos animaciones se detienen.

El fondo de la portada (`hero.webm`, `hero.mp4` y `hero-poster.webp`) es un bucle de 12 s, sin sonido, con moléculas de péptido en 3D (esferas y enlaces con iluminación física, Three.js) que giran una vuelta completa por bucle; las del fondo van desenfocadas para dar profundidad. Se hizo con HyperFrames y su fuente está en `design/hero-video/` (Three.js r170 copiado en `assets/lib/`). Para cambiarlo: editar `compositions/ambient.html`, renderizar con `npx hyperframes render --quality delivery --output renders/hero-master.mp4` y codificarlo a 1920×1080 con ffmpeg (H.264 CRF 20 y VP9 CRF 30, sin audio; unos 3 MB y 1,7 MB). En móvil una capa oscura más fuerte mantiene legible el título. Con `prefers-reduced-motion` se muestra solo el póster.

## Logotipo y favicon

La marca es «Amino Otter». Los originales (verde azulado, SVG de Inkscape y PNG) están en `design/brand/source/`. Con VectorCraft se recolorearon a tinta (`#0B1B2B`) y a blanco, se ajustó la mesa de trabajo al dibujo y se armaron los íconos; los resultados están en `design/brand/out/`.

- **Logotipo:** vectorial, `static/brand/logo.svg` (tinta, fondos claros) y `logo-white.svg` (fondos oscuros). Lo usa `BrandMark` en el encabezado y el pie cuando no hay un logotipo subido en Configuración.
- **Favicon:** nutria blanca sobre un cuadrado redondeado de tinta, visible en pestañas claras y oscuras: `static/favicon.svg`, con `favicon-32.png` y `favicon.png` (512 px) para navegadores sin SVG. `apple-touch-icon.png` es cuadrado completo porque iOS redondea las esquinas.
- **Panel:** la barra lateral usa la nutria blanca (`static/brand/mark-white.svg`).

## Fuentes alojadas en el sitio

La CSP solo permite `font-src 'self'`. Por eso Outfit y Work Sans se sirven desde `static/fonts/`: subconjunto latino, que cubre el español, en formato woff2 variable. Sus licencias OFL están junto a ellas.

## Reglas

- No usar el verde como color de marca ni íconos sanitarios en la interfaz de la tienda. Los textos regulatorios, como la licencia, el regente y el aviso, se mantienen en el pie.
- El acento cobre se reserva para ofertas y señales puntuales. Las acciones usan tinta.
- Los elementos táctiles miden al menos 44 px en pantallas táctiles.
- Todo texto de interfaz tiene un contraste mínimo de 4.5:1.
