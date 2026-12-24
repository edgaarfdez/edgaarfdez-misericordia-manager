# Registro de recursos · Operación Patrimonio 01

Versión 1.0 · 22-12-2026 · Rama `claude/patrimonio-01-altar-mayor`

Estado de las siete piezas: **modelado, optimizado, exportado y validado** (validador glTF sin errores, reimportación en Blender y carga en three.js 0.180). **No integrado ni probado dentro del videojuego.**

| Identificador | Pieza | Alto × ancho × fondo de la caja (m) | Maestro (triángulos) | LOD0 | LOD1 | LOD2 |
|---|---|---|---|---|---|---|
| `retablo` | Retablo mayor: arquitectura, columnas, orejeras y sagrario | 5.19 × 4.10 × 0.82 | 929.264 | 133.979 tri · 18 prim. · 6.64 MB | 55.892 tri · 18 prim. · 2.89 MB | 21.538 tri · 18 prim. · 1.24 MB |
| `retablo-imagineria` | Retablo mayor: Asunción, ángeles y ático | 5.03 × 3.73 × 0.73 | 2.323.146 | 135.914 tri · 15 prim. · 6.63 MB | 59.902 tri · 15 prim. · 2.96 MB | 25.376 tri · 15 prim. · 1.50 MB |
| `ecce-homo` | Santísimo Ecce-Homo de la Misericordia | 1.57 × 0.76 × 1.08 | 1.407.398 | 138.615 tri · 10 prim. · 4.79 MB | 48.000 tri · 10 prim. · 1.56 MB | 13.993 tri · 10 prim. · 0.56 MB |
| `clemencia` | Nuestra Señora de la Clemencia | 1.83 × 0.99 × 0.85 | 496.610 | 109.986 tri · 19 prim. · 4.35 MB | 41.990 tri · 18 prim. · 1.69 MB | 12.938 tri · 18 prim. · 0.58 MB |
| `altar` | Altar mayor, altar exento, retablitos y objetos litúrgicos | 2.08 × 5.20 × 2.87 | 167.530 | 74.464 tri · 35 prim. · 3.76 MB | 25.983 tri · 35 prim. · 1.40 MB | 7.913 tri · 35 prim. · 0.53 MB |
| `peana-ecce-homo` | Peana y arca del Ecce-Homo | 0.44 × 1.16 × 1.18 | 472 | 372 tri · 2 prim. · 0.08 MB | 372 tri · 2 prim. · 0.04 MB | 372 tri · 2 prim. · 0.02 MB |
| `peana-clemencia` | Mesa de la Clemencia | 0.96 × 1.14 × 0.90 | 140 | 138 tri · 4 prim. · 0.55 MB | 138 tri · 4 prim. · 0.20 MB | 138 tri · 4 prim. · 0.08 MB |

Las medidas son estimadas a partir de fotografías (véase ART_SOURCES.md).

## Archivos de cada pieza

- `modelos/<id>.blend`: fuente editable con los objetos separados. Usa las texturas de `texturas/`.
- `modelos/<id>-maestro.glb`: alta resolución, comprimido con Draco. Solo para archivo y renders, no para el juego.
- `modelos/<id>-LOD0.glb`, `-LOD1.glb` y `-LOD2.glb`: versiones de juego.
- `modelos/gltf/<id>/`: el LOD0 en glTF con texturas sueltas.
- `modelos/resumen.json`: cifras de la exportación.

## Texturas y materiales

- 22 mapas PBR propios en `texturas/`, de hasta 2048 px. En los niveles de juego bajan a 1024, 512 y 256 px.
- No se han hecho mapas de 4096 u 8192: no hay fotografía que aporte ese detalle, y ampliarlos solo añadiría peso.
- La policromía de las imágenes es color por vértice (`COLOR_0`).

## Regenerar

`cd fuente && python exportar.py <id> [<id>…]`

Requiere Python 3.13 con `bpy` 5.3.1, NumPy, SciPy, scikit-image y OpenCV, `@gltf-transform/cli` 4.5.1 y los datos CC0 de MPFB2/MakeHuman. Las rutas de estas dos últimas se indican con las variables de entorno `GLTF_TRANSFORM` y `MH_DATA`. Si faltan los óvalos, ejecutar antes `pinturas.py`.
