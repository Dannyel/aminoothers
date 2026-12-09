# ADR-013 · Despliegue en Railway y Neon con GitHub Actions

- Fecha: 2026-12-07
- Estado: aprobada
- Reemplaza: la D17 (VPS con Docker Compose) como forma de despliegue principal

## D23 · Railway + Neon + Cloudflare, con despliegue automático (decisión de la usuaria)

Para el primer release, la usuaria contrató servicios administrados en lugar de un VPS:

| Servicio | Uso |
|---|---|
| **Neon** | PostgreSQL administrado (región AWS US East) |
| **Railway** | Dos servicios desde el repositorio de GitHub: `backend` (API) y `frontend` (tienda y panel, BFF) |
| **Cloudflare** | DNS del dominio |
| **Porkbun** | Registro del dominio; sus nameservers apuntan a Cloudflare |

La aplicación no cambia: se usan los mismos `backend/Dockerfile` y `frontend/Dockerfile` y las mismas variables de entorno. Solo cambia dónde corre cada pieza.

```
dominio ──▶ Cloudflare DNS ──▶ Railway: frontend ──red privada──▶ Railway: backend ──▶ Neon
                                                                     │
                                                                     └─ volumen /data/uploads
```

- **El backend no tiene dominio público.** Igual que en el VPS, el navegador solo habla con el BFF. El frontend llega al backend por la red privada de Railway.
- **Los archivos subidos** (imágenes de productos, comprobantes) se guardan en un volumen de Railway montado en `/data/uploads`.
- **Cloudflare en modo «solo DNS»** (nube gris). Railway emite el certificado HTTPS. Además, el frontend confía en un solo proxy delante (`XFF_DEPTH=1`). Con el proxy de Cloudflare habría dos, y el límite de intentos por IP vería la IP equivocada.

## Despliegue automático (gratis)

El repositorio es público, así que GitHub Actions no tiene límite de minutos. Si se vuelve privado, el plan gratuito trae 2 000 minutos al mes, y cada push usa unos 5 a 8.

Workflow `.github/workflows/ci-deploy.yml`:

1. **En cada pull request y cada push a `main`**:
   - backend: lint, pruebas unitarias, compilación y pruebas e2e contra un PostgreSQL temporal;
   - frontend: lint, `svelte-check`, pruebas y compilación.
2. **Solo en un push a `main` y si todo pasó**:
   - `prisma migrate deploy` contra Neon;
   - el seed idempotente de permisos y roles.
   - Corre en un grupo de concurrencia para que nunca haya dos migraciones a la vez.
3. **Railway despliega cada servicio al recibir el push.** Tiene activado **«Wait for CI»**: si el workflow falla, no despliega y la versión en línea sigue igual.

**Las migraciones van antes que el código nuevo.** Por eso deben ser compatibles con la versión anterior mientras dura el despliegue:

- agregar tablas o columnas con valor por defecto se hace en un solo release;
- borrar o renombrar se hace en dos releases (ver `docs/migraciones.md`).

## Alternativas descartadas

- **Seguir con el VPS (D17).** Se descarta por ahora: hay que administrar el servidor, el sistema operativo, los respaldos y el firewall. Los archivos de la D17 se conservan como alternativa:
  - `docker-compose.prod.yml`;
  - `docker/`;
  - `docs/despliegue.md`.
- **Migrar con el pre-deploy command de Railway.** La imagen `runtime` no trae el CLI de Prisma. Habría que agrandarla o agregar otra imagen. En GitHub Actions las migraciones ya tienen el CLI, y un fallo se ve en el mismo lugar que las pruebas.
- **Desplegar desde GitHub Actions con el CLI de Railway.** Necesitaría un token de Railway como secret. La integración nativa de Railway con «Wait for CI» logra lo mismo sin otra credencial.

## Riesgos y pendientes

- **Correo:**
  - La cuenta de Railway está en el plan Hobby, donde el SMTP saliente está bloqueado.
  - Por eso se agregó el transporte `MAIL_TRANSPORT=resend`: envía por la API HTTPS de Resend con el `fetch` de Node, sin dependencias nuevas.
  - SMTP sigue disponible para el VPS o para un plan Pro.
  - Si Resend responde con un error, la bandeja de salida reintenta el envío.
- **Cómputo de Neon:** el backend consulta la base cada 30 s (bandeja de correos y reservas), así que la base no se suspende. El plan debe cubrir cómputo encendido todo el mes.
- **Respaldos:**
  - **Base de datos:** la restauración a un punto en el tiempo de Neon; la ventana depende del plan.
  - **Archivos:** en el plan Hobby, Railway no permite backups del volumen. Se respaldan a mano con `scripts/respaldo-uploads.sh`, que descarga el volumen con el CLI. Cuando el volumen de pedidos lo justifique, el paso siguiente es Cloudflare R2 (gratis hasta 10 GB) o el plan Pro de Railway.
  - El servicio `backup` del compose no aplica aquí.
