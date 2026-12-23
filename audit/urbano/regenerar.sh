#!/bin/sh
# Rehace los datos derivados cuando cambian el terreno, las huellas o las fachadas. Desde la raíz del proyecto.
set -e
N="node --max-old-space-size=5500"; T=$(mktemp -d)
python3 audit/urbano/documental/compilar.py | head -2 || true   # fachadas documentadas
node audit/urbano/calles.mjs                  # rasante de las calles
$N audit/urbano/escaleras.mjs >/dev/null      # escalinatas (OSM + cotas reales)
$N audit/urbano/muros.mjs | tail -2           # muros con foto sobre escalón medido
$N audit/urbano/auditar.mjs $T/a.json >/dev/null && python3 audit/urbano/tapados.py $T/a.json
$N audit/barrer32.mjs $T | grep barrido && cp $T/pasos32.json pasos32.json
$N audit/peatones33.mjs | tail -1             # banda33.json
$N audit/apoyos34.mjs | grep estrechos        # anchos34.json
$N audit/urbano/auditar.mjs ${1:-$T/final.json} | sed -n '/autorizada/,/triang/p'
