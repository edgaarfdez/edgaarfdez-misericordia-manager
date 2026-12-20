#!/usr/bin/env bash
# Regenera todos los entregables de dist/ desde el código fuente.
# Uso: tools/build-all.sh   (BLENDER_PY=/ruta/python-con-bpy para generar también el .blend)
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/build.mjs          # dist/capilla-preview.html (visor autónomo)
node tools/export-glb.mjs     # dist/capilla-interior.glb y -optimizado.glb (navegador headless)
node tools/manifest.mjs       # dist/capilla-interior.json
node tools/fichas.mjs         # tabla de fichas de INFORME-FIDELIDAD.md
if [ -n "${BLENDER_PY:-}" ]; then
  "$BLENDER_PY" tools/make-blend.py dist/capilla-interior.glb dist/capilla-interior.blend
  rm -f dist/capilla-interior.blend1
else
  echo "BLENDER_PY no definido: se conserva el .blend existente (requiere bpy o 'blender -b -P')."
fi
node --test test/capilla.test.mjs
