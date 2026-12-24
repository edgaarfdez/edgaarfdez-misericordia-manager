#!/bin/sh
# Mide sobre la escena real la cota de apoyo y regenera catálogo y GLB. Desde la raíz: sh infraestructura-viaria/validacion/medir.sh [raíz del juego]
set -e
J=${1:-.};A=infraestructura-viaria
rm -f $A/fuente/cotas_medidas.json.gz
python3 $A/fuente/generar.py >/dev/null
node $A/validacion/visor.mjs "$J" /tmp/visor.html
python3 $A/validacion/fotos.py /tmp/visor.html --cotas /tmp/iv_pedir.json /tmp/iv_cotas.json
python3 -c "import json,gzip;k=json.load(open('/tmp/iv_claves.json'));v=json.load(open('/tmp/iv_cotas.json'));open('$A/fuente/cotas_medidas.json.gz','wb').write(gzip.compress(json.dumps({a:round(b,3) for a,b in zip(k,v) if b is not None},separators=(',',':')).encode(),mtime=0))"
python3 $A/fuente/generar.py
node $A/validacion/visor.mjs "$J" /tmp/visor.html
python3 $A/validacion/fotos.py /tmp/visor.html --apoyos /tmp/apoyos.json
node $A/validacion/visor.mjs "$J" /tmp/visor_limpio.html --limpio
