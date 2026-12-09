# Despliegue en Railway + Neon (D23)

Despliegue principal de producción ([ADR-013](decisiones/ADR-013-despliegue-railway-neon.md)). La alternativa con un VPS propio está en [despliegue.md](despliegue.md).

```
dominio ──▶ Cloudflare DNS ──▶ Railway: frontend ──red privada──▶ Railway: backend ──▶ Neon (PostgreSQL)
                                                                     │
                                                                     ├─ volumen /data/uploads
                                                                     └─ Resend (correo, por HTTPS)
```

Cada push a `main` sigue este camino:

1. GitHub Actions corre las pruebas.
2. Si pasan, aplica las migraciones en Neon.
3. Railway despliega lo que cambió.

Si falla un paso, la versión en línea no cambia.

---

## Antes de empezar

Necesitas:

- **Cuentas:** Neon, Railway (conectada a GitHub), Cloudflare y Porkbun.
- **Una cuenta de [Resend](https://resend.com)** (plan gratuito) con tu dominio verificado y una clave de API.
  - En el plan Hobby de Railway el SMTP saliente está bloqueado. Por eso producción usa `MAIL_TRANSPORT=resend`, que envía por HTTPS.
  - El backend **no arranca en producción sin un transporte de correo real**: `resend` o `smtp`.
- **En tu máquina:** `openssl` para generar los secretos y el repositorio clonado con `pnpm install` en `backend/`.

Genera los dos secretos de la API, **distintos entre sí**, y guárdalos en un gestor de contraseñas:

```bash
openssl rand -hex 32   # JWT_ACCESS_SECRET
openssl rand -hex 32   # TOTP_ENCRYPTION_KEY
```

> **Cuidado:** si `TOTP_ENCRYPTION_KEY` cambia, nadie podrá validar su doble factor. No la regeneres después del primer despliegue.

---

## 1. Neon: base de datos

1. Crea un proyecto en la región **AWS US East (N. Virginia)**, la misma región que usarás en Railway.
2. En **Connect**, copia la cadena de conexión **directa**:
   - **desactiva «Connection pooling»**: el host no debe llevar `-pooler`;
   - tiene la forma `postgresql://usuario:clave@ep-xxxx.us-east-1.aws.neon.tech/neondb?sslmode=require`.
3. Esa cadena se usa en dos lugares: el secret de GitHub (paso 2) y la variable `DATABASE_URL` del backend en Railway (paso 3).

No hace falta crear extensiones a mano: la primera migración instala `citext`, `pg_trgm` y `unaccent`, y Neon las admite.

---

## 2. GitHub: secrets del workflow

En el repositorio, ve a **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Valor | Cuándo |
|---|---|---|
| `NEON_DATABASE_URL` | La cadena directa de Neon | Siempre |
| `INITIAL_ADMIN_EMAIL` | Correo del primer superadministrador | Solo para el primer despliegue |
| `INITIAL_ADMIN_PASSWORD` | Contraseña de 12 caracteres o más | Solo para el primer despliegue; **bórralo después** |

El workflow está en `.github/workflows/ci-deploy.yml`:

| Evento | Qué corre |
|---|---|
| Pull request a `main` | Pruebas de backend (lint, unitarias, build y e2e con un PostgreSQL temporal) y de frontend (lint, `svelte-check`, unitarias y build) |
| Push a `main` | Lo mismo y, si todo pasa, el trabajo **«Migraciones en Neon»**: `prisma migrate deploy` y luego el seed de permisos y roles |
| Manual (**Actions → CI y despliegue → Run workflow**) | Lo mismo que un push |

---

## 3. Railway: los dos servicios

### 3.1 Crear el proyecto

En Railway, elige **New Project → Deploy from GitHub repo → (tu repositorio)** y crea **dos servicios** desde el mismo repositorio. Ponles exactamente los nombres `backend` y `frontend`, porque la variable `API_URL` usa el nombre del servicio.

### 3.2 Configuración de cada servicio (Settings)

| Opción | backend | frontend |
|---|---|---|
| Root Directory | `/backend` | `/frontend` |
| Builder | Dockerfile (lo detecta solo) | Dockerfile (lo detecta solo) |
| Watch Paths | `/backend/**` | `/frontend/**` |
| Región | US East | US East |
| Branch | `main` | `main` |
| **Wait for CI** | **activado** | **activado** |
| Healthcheck Path | `/api/v1/health` | `/health` |
| Dominio público | **ninguno** | el tuyo (paso 4) |
| Volumen | **Add Volume**, montado en `/data/uploads` | — |

- **Watch Paths:** cada servicio se vuelve a desplegar solo cuando cambia su carpeta.
- **Wait for CI:** Railway espera a que el workflow de GitHub termine bien. Sin esta opción despliega aunque fallen las pruebas.

### 3.3 Variables del backend

```
NODE_ENV=production
PORT=3000
DATABASE_URL=<cadena directa de Neon>
FRONTEND_URL=https://tudominio.com
CORS_ORIGINS=https://tudominio.com
TRUST_PROXY=uniquelocal
SWAGGER_ENABLED=false
JWT_ACCESS_SECRET=<openssl rand -hex 32>
TOTP_ENCRYPTION_KEY=<openssl rand -hex 32, distinto>
MFA_ISSUER=Amino Otter
UPLOAD_DIR=/data/uploads
MAIL_TRANSPORT=resend
MAIL_FROM=Amino Otter <no-reply@tudominio.com>
RESEND_API_KEY=<clave de Resend>
RAILWAY_RUN_UID=0
```

- **`TRUST_PROXY=uniquelocal`:** el frontend llega por la red privada de Railway (direcciones privadas IPv6), y el backend acepta de ahí la IP real del cliente.
- **`MAIL_FROM`:** el dominio debe estar verificado en Resend; si no, Resend rechaza el envío con 403. Con un plan de Railway que permita SMTP, se puede usar `MAIL_TRANSPORT=smtp` con las variables `SMTP_*`.
- **`RAILWAY_RUN_UID=0`:** la imagen corre como el usuario `node`, pero Railway monta los volúmenes como `root`. Sin esta variable, la API no puede guardar imágenes ni comprobantes.
- **La tabla completa de variables** está en [variables de entorno](variables-entorno.md).

### 3.4 Variables del frontend

```
PORT=3000
API_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:3000
ORIGIN=https://tudominio.com
```

`${{backend.RAILWAY_PRIVATE_DOMAIN}}` se escribe tal cual: Railway lo reemplaza por la dirección privada del servicio `backend` (`backend.railway.internal`). La imagen ya trae `BODY_SIZE_LIMIT=8M` y los encabezados del proxy.

---

## 4. Dominio: Porkbun → Cloudflare → Railway

1. **Cloudflare:** elige **Add a site**, escribe tu dominio y el plan Free. Cloudflare te da dos nameservers.
2. **Porkbun:** en tu dominio, entra a **Details → Authoritative Nameservers** y reemplaza los de Porkbun por los dos de Cloudflare. El cambio tarda de minutos a unas horas.
3. **Railway:** en el servicio `frontend`, ve a **Settings → Networking → Custom Domain**.
   - Agrega `tudominio.com` y también `www.tudominio.com`.
   - Puerto de destino: `3000`.
   - Railway muestra, para cada uno, un **CNAME** y un **TXT** de verificación.
4. **Cloudflare → DNS:** crea esos registros.
   - Para el dominio raíz, Cloudflare acepta un CNAME en `@` y lo aplana solo.
   - **Pon el proxy en gris («DNS only»)**:
     - Railway emite el certificado HTTPS;
     - el frontend cuenta un solo proxy delante (`XFF_DEPTH=1`);
     - con la nube naranja, el límite de intentos de login vería IPs de Cloudflare.
5. **Resend → Domains → Add Domain:** escribe tu dominio. Resend muestra los registros (MX y TXT de SPF y DKIM).
   - Créalos en **Cloudflare → DNS**.
   - Agrega también un DMARC, por ejemplo `_dmarc` TXT `v=DMARC1; p=quarantine; rua=mailto:tu@correo`.
   - Cuando Resend marque el dominio como **Verified**, crea la clave en **API Keys** con permiso «Sending access».

---

## 5. Primer despliegue

1. Con los secrets, las variables y el volumen listos, haz un push a `main`, o lanza el workflow a mano desde **Actions**.
2. En **Actions** se ven las pruebas y luego **Migraciones en Neon**. En el primer despliegue se aplican todas las migraciones y se crea el superadministrador con `INITIAL_ADMIN_*`.
3. Cuando el workflow termina en verde, Railway construye y publica los dos servicios. El progreso se ve en **Deployments**.
4. Comprueba que todo responde:
   ```bash
   curl -fsS https://tudominio.com/health   # {"status":"ok","api":"up","database":"up"}
   ```
5. Ingresa a `https://tudominio.com/admin/login` y configura el doble factor, que es obligatorio.
6. **Borra los secrets `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD`** en GitHub.
7. Sigue los pasos de «Después del primer despliegue» de [despliegue.md](despliegue.md):
   - Configuración de la tienda;
   - usuarios del personal;
   - una compra de prueba.

---

## Publicar una versión nueva

```bash
git push origin main
```

1. GitHub Actions corre las pruebas y aplica las migraciones pendientes.
2. Railway despliega el servicio cuya carpeta cambió.
3. Railway espera el *healthcheck* antes de mandarle tráfico; mientras tanto la versión anterior sigue atendiendo.

**Las migraciones deben ser compatibles con la versión anterior** (regla 5 de [migraciones](migraciones.md#reglas)). Se aplican unos minutos antes de que el código nuevo esté en línea.

**Volver a una versión anterior:**

- En Railway, entra a **Deployments**, abre el despliegue anterior y elige **Redeploy**.
- Las migraciones no se revierten. Por eso las migraciones destructivas se hacen en dos releases.

---

## Respaldos y restauración

| Qué | Dónde | Cómo |
|---|---|---|
| Base de datos | Neon | **Restore** (restauración a un punto en el tiempo). La ventana depende del plan de Neon |
| Imágenes y comprobantes | Volumen de Railway | **En el plan Hobby, Railway no permite crear backups del volumen** (solo en Pro). Se respaldan a mano con `scripts/respaldo-uploads.sh` (ver abajo) |

### Respaldo manual de los archivos

Preparación, una sola vez en tu computadora:

```bash
railway login                      # si la sesión venció
railway link                       # en la carpeta del repositorio: diegoApp / production
railway ssh keys add               # registra tu llave SSH; el CLI descarga por SSH
```

Cada semana, y siempre después de cargar productos nuevos:

```bash
scripts/respaldo-uploads.sh
```

- **Qué hace:**
  - descarga todo el volumen a `~/Respaldos/aminootter/uploads/AAAA-MM-DD_HHMM/`;
  - deja la carpeta con permisos 700;
  - conserva los 8 respaldos más recientes y borra los anteriores.
- **Variables para cambiar el comportamiento:** `RESPALDO_DIR` (destino), `RESPALDO_CONSERVAR` (cuántos respaldos guardar) y `RAILWAY_VOLUME` (nombre del volumen).
- **Restricción:** el script se niega a guardar dentro del repositorio, porque el repositorio es público y los comprobantes son datos de clientes.
- **Para restaurar:**
  ```bash
  railway volume files --volume backend-volume upload <carpeta-del-respaldo> / --overwrite
  ```
- **Recomendación:** guarda una copia de `~/Respaldos` fuera de la computadora (disco externo o nube personal).
- **Cuando haya muchos archivos**, conviene pasar a Cloudflare R2 (ADR-013) o al plan Pro de Railway, que tiene backups automáticos.

Prueba una restauración antes de abrir al público:

1. En Neon, crea una **branch** desde un punto anterior.
2. Conecta una copia local a esa branch.

---

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| El workflow falla en «Verificar el secret NEON_DATABASE_URL» | Falta el secret `NEON_DATABASE_URL` |
| `prisma migrate deploy` no conecta | Se usó la cadena con `-pooler`. Usa la directa. Si persiste, quita `&channel_binding=require` de la cadena |
| El seed falla con «No hay superadministrador» | Primer despliegue sin los secrets `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` |
| La API no arranca con un error de variables | Falta una variable o es muy corta (secretos de 32 caracteres o más). En producción `MAIL_TRANSPORT` debe ser `resend` (con `RESEND_API_KEY`) o `smtp` |
| La tienda responde 502, o `/health` devuelve `"api":"down"` | El frontend no llega al backend. Revisa `API_URL`, que el servicio se llame `backend` y que su `PORT` sea `3000` |
| Error al subir una imagen o comprobante | Falta el volumen en `/data/uploads` o la variable `RAILWAY_RUN_UID=0` |
| Los correos no salen (`notification_logs` en error) | Con Resend: «Resend respondió 403» indica un dominio sin verificar, y «401», una clave incorrecta. Con SMTP: el plan de Railway lo bloquea, o las credenciales son incorrectas |
| Railway despliega aunque fallen las pruebas | **Wait for CI** está desactivado en el servicio |
