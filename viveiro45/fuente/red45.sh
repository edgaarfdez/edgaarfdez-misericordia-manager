#!/bin/sh
# Regenera pasos32.json tras tocar secciones45.json. Uso: sh viveiro45/fuente/red45.sh carpeta_version_base
set -e; R=$(pwd); T=$(mktemp -d); git show 782b0c5:pasos32.json > pasos32.json
(cd "$1" && node --max-old-space-size=5000 "$R/viveiro45/fuente/red45_volcar.mjs" "$T/A.json")
node --max-old-space-size=5000 viveiro45/fuente/red45_volcar.mjs "$T/B.json"
node --max-old-space-size=6000 audit/barrer32.mjs "$T" > "$T/registro.txt"
python3 viveiro45/fuente/red45_remapear.py "$T/A.json" "$T/B.json" "$T/pasos32.json"
