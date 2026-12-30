#!/bin/sh
# Rehace museo46/patrimonio46.bin desde los modelos del repositorio. Uso, desde la raíz: PK=ruta/node_modules sh museo46/taller/hacer.sh carpeta_vacia
# PK necesita @gltf-transform/{core,extensions,functions}, meshoptimizer, draco3dgltf y sharp. Python: numpy, trimesh y embreex.
set -e
node museo46/taller/preparar.mjs "$1"
python3 museo46/taller/sombras.py "$1"
node museo46/taller/empaquetar.mjs "$1" $2
