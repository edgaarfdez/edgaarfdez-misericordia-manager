#!/usr/bin/env bash
# Regenera todos los entregables de dist/ desde el código fuente (versión 2.0).
# Requisitos: node + three/esbuild (npm install en la raíz), playwright (NODE_PATH) y Python con
# bpy 5.x (pip install bpy) + datos CC0 de MPFB2 en MH_DATA para las piezas patrimoniales.
# Uso: tools/build-all.sh            (BLENDER_PY=python3 por defecto)
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${BLENDER_PY:-python3}"
if "$PY" -c "import bpy" 2>/dev/null; then
  "$PY" blender/retablo.py --export      # dist/modelos/retablo/*
  "$PY" blender/eh_build.py --export     # dist/modelos/ecce-homo/*
  "$PY" blender/clemencia.py --export    # dist/modelos/clemencia/*
  rm -f dist/modelos/*/*.blend1
else
  echo "bpy no disponible: se conservan los modelos de dist/modelos."
fi
node tools/build.mjs          # dist/capilla-preview.html (visor autónomo, piezas 2.0 incrustadas)
node tools/export-glb.mjs     # dist/capilla-interior.glb (maestro) y -optimizado.glb
node tools/manifest.mjs       # dist/capilla-interior.json
node tools/fichas.mjs         # tabla de fichas de INFORME-FIDELIDAD.md
if "$PY" -c "import bpy" 2>/dev/null; then
  "$PY" tools/make-blend.py dist/capilla-interior.glb dist/capilla-interior.blend
  rm -f dist/capilla-interior.blend1
fi
node --test test/capilla.test.mjs test/patrimonio.test.mjs
