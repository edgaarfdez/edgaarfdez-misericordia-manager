#!/bin/sh
# Regenera pasos32.json tras tocar secciones45.json. Uso: sh viveiro45/fuente/red45.sh carpeta_version_base
set -e; R=$(pwd); T=$(mktemp -d); git -C "$1" show HEAD:pasos32.json > pasos32.json
(cd "$1" && node --max-old-space-size=5000 "$R/viveiro45/fuente/red45_volcar.mjs" "$T/A.json")
node --max-old-space-size=5000 viveiro45/fuente/red45_volcar.mjs "$T/B.json"
node --max-old-space-size=6000 audit/barrer32.mjs "$T" > "$T/registro.txt"
python3 viveiro45/fuente/red45_remapear.py "$T/A.json" "$T/B.json" "$T/pasos32.json"
# La banda va por índices de la red validada: se conserva donde no hay cambios y se toma la recién calculada donde los hay
git -C "$1" show HEAD:banda33.json > "$T/banda_base.json"
(cd "$1" && node --max-old-space-size=5000 "$R/viveiro45/fuente/red45_volcar.mjs" "$T/VA.json" validada)
node --max-old-space-size=5000 viveiro45/fuente/red45_volcar.mjs "$T/VB.json" validada
node --max-old-space-size=6000 audit/peatones33.mjs > "$T/registro_banda.txt"; mv banda33.json "$T/banda_nueva.json"
python3 viveiro45/fuente/red45_banda.py "$T/VA.json" "$T/VB.json" "$T/banda_base.json" "$T/banda_nueva.json"
