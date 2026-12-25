# Viveiro Humano 2.0

Personas de Misericordia Manager: 230 animaciones nuevas sobre las 143 de `../01-movimiento-humano` (373 en total), 41 rostros con expresión, un motor de personaje por capas y un laboratorio para probarlo todo.

| Qué | Dónde |
|---|---|
| Animaciones, un GLB por cuerpo y familia | `animaciones/<cuerpo>/<familia>.glb` |
| Catálogo único de las 373, con sus metadatos | `animaciones/catalogo.json`; para leer, `docs/CATALOGO.md` |
| Rostros con 21 formas faciales | `modelos/MM-CAR-xx_LOD1.glb`, `modelos/MM-PRO-01_LOD0/1.glb` |
| Maestros de Blender, un archivo por cuerpo | `maestros/viveiro-humano-<cuerpo>.blend` |
| Motor (three.js r180) | `juego/mm-humano.js`, `juego/cara.js` |
| Laboratorio | `laboratorio/` |
| Fuente que genera todo | `fuente/` |

Leer primero: [estado](docs/CURRENT_STATE.md), [entrega gráfica](docs/ART_HANDOFF.md), [entrega técnica para Astra](docs/TECH_HANDOFF.md), [fallos conocidos](docs/KNOWN_BUGS.md).

## Abrir el laboratorio

```
npm install
python3 laboratorio/prepara.py
npx http-server laboratorio/publica      # o cualquier servidor de archivos
```

No funciona abriendo el HTML con doble clic: carga los datos por partes.

## Recuperar o rehacer

Los GLB, el catálogo y los maestros están en la rama; no hace falta regenerarlos para usarlos. Para rehacerlos:

1. Python 3.11 con `bpy`, `numpy`, `scipy`, `shapely`, `trimesh`, `meshoptimizer` y los demás de `../01-movimiento-humano/fuente/requisitos.txt`.
2. Descargar fuera del repositorio las capturas (`una-dinosauria/cmu-mocap`, revisión 09a07f5) y los datos de MakeHuman (`makehumancommunity/mpfb2`, revisión 30c159e). Indicar sus rutas en `CMU_DATA` y `MH_DATA`.
3. `cd fuente && python3 exporta2.py && python3 catalogo2.py && python3 maestros2.py ../maestros`.
4. Rostros: `python3 caras.py <carpeta> todas`. Usa la biblioteca `assets/nueva-generacion/personas/lib`.

Para volver al juego sin este trabajo basta la rama `claude/assets/misericordia-real` (1f5e2c2): no se ha tocado.
