#!/usr/bin/env sh
# Abre la taquilla en Chrome/Chromium con impresión silenciosa (sin diálogo del navegador).
set -eu
URL="${1:-https://vps-5586828-x.dattaweb.com/animalitos/}"
BROWSER="${CHROME_BIN:-}"
if [ -z "$BROWSER" ]; then
  for candidato in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$candidato" >/dev/null 2>&1; then
      BROWSER="$candidato"
      break
    fi
  done
fi
if [ -z "$BROWSER" ]; then
  echo "No se encontró Google Chrome ni Chromium en este equipo." >&2
  exit 1
fi
if pgrep -x "$(basename "$BROWSER")" >/dev/null 2>&1; then
  echo "Cierra todas las ventanas de Chrome/Chromium y vuelve a ejecutar este acceso directo." >&2
  echo "El parámetro de impresión silenciosa solo se aplica al iniciar el navegador." >&2
  exit 1
fi
exec "$BROWSER" --kiosk-printing --new-window "$URL"
