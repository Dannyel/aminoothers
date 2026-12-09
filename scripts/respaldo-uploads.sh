#!/usr/bin/env bash
# Respaldo manual del volumen de archivos de producción (imágenes de productos y
# comprobantes de pago) a esta computadora. En el plan Hobby de Railway no hay
# backups de volúmenes; ver «Respaldos» en docs/despliegue-railway.md.
#
# Uso (desde cualquier carpeta):
#   scripts/respaldo-uploads.sh
#
# Variables opcionales:
#   RESPALDO_DIR       carpeta de destino   (por defecto ~/Respaldos/aminootter/uploads)
#   RESPALDO_CONSERVAR cuántos respaldos guardar; los más viejos se borran (por defecto 8)
#   RAILWAY_VOLUME     nombre del volumen   (por defecto backend-volume)
#
# Requisitos, una sola vez:
#   - CLI de Railway con sesión iniciada (railway login) y el repositorio vinculado
#     al proyecto (railway link).
#   - Una llave SSH registrada en Railway (railway ssh keys add): el CLI descarga
#     los archivos por SSH.
#
# Los comprobantes de pago son datos de clientes: el destino queda con permisos
# 700 y NUNCA debe estar dentro del repositorio (es público).
set -euo pipefail

DESTINO_BASE="${RESPALDO_DIR:-$HOME/Respaldos/aminootter/uploads}"
CONSERVAR="${RESPALDO_CONSERVAR:-8}"
VOLUMEN="${RAILWAY_VOLUME:-backend-volume}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

case "$(realpath -m "$DESTINO_BASE")/" in
  "$REPO"/*)
    echo "Error: el destino no puede estar dentro del repositorio ($REPO)." >&2
    exit 1
    ;;
esac
if ! [[ "$CONSERVAR" =~ ^[1-9][0-9]*$ ]]; then
  echo "Error: RESPALDO_CONSERVAR debe ser un número mayor que cero." >&2
  exit 1
fi
command -v railway >/dev/null || {
  echo "Error: falta el CLI de Railway (npm install -g @railway/cli)." >&2
  exit 1
}

# El CLI toma el proyecto vinculado desde la carpeta del repositorio.
cd "$REPO"
railway whoami >/dev/null 2>&1 || {
  echo "Error: no hay sesión en Railway. Ejecute: railway login" >&2
  exit 1
}

mkdir -p "$DESTINO_BASE"
chmod 700 "$DESTINO_BASE"
DESTINO="$DESTINO_BASE/$(date +%Y-%m-%d_%H%M)"
PARCIAL="$DESTINO.parcial"
rm -rf -- "$PARCIAL"

echo "Descargando el volumen «$VOLUMEN» en $DESTINO ..."
if ! railway volume files --volume "$VOLUMEN" download / "$PARCIAL"; then
  rm -rf -- "$PARCIAL"
  echo "Error: la descarga falló (¿llave SSH registrada? railway ssh keys add)." >&2
  exit 1
fi
# El CLI puede terminar con código 0 aunque falle la autenticación SSH.
if [[ ! -d "$PARCIAL" ]]; then
  echo "Error: no se descargó nada. Revise la llave SSH: railway ssh keys list" >&2
  exit 1
fi
mv -- "$PARCIAL" "$DESTINO"

ARCHIVOS="$(find "$DESTINO" -type f | wc -l)"
TAMANO="$(du -sh "$DESTINO" | cut -f1)"
echo "Listo: $ARCHIVOS archivos, $TAMANO en $DESTINO"

# Rotación: conserva solo los respaldos más recientes (carpetas con fecha).
mapfile -t VIEJOS < <(
  find "$DESTINO_BASE" -mindepth 1 -maxdepth 1 -type d \
    -regextype posix-extended -regex '.*/[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{4}' \
    | sort -r | tail -n +"$((CONSERVAR + 1))"
)
for VIEJO in "${VIEJOS[@]}"; do
  rm -rf -- "$VIEJO"
  echo "Borrado respaldo antiguo: $(basename "$VIEJO")"
done
