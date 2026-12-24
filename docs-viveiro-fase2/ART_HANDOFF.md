# Entrega a Astra
Código en `fase2/`. Lo monta `urban.js` con `fase2(...)`; grupo `Viveiro_fase2` y malla `Porta_Carlos_V`.

## Adaptaciones que os corresponden
1. **Puente:** las aceras están 26 cm más altas. `real/calzada40.js` sube el dibujo de los peatones con `alza42(x,z)`; la simulación sigue en la cota antigua. Conviene llevarlo a la red peatonal.
2. **Porta de Carlos V:** el arco mide 2,9 m, no 4. `fits()` en `urban.js` ya usa el valor nuevo. Comprobad el paso del trono y de las filas laterales en procesión; no se ha probado.
3. **Paso inferior:** `HUECOS[2]` de `urbano25.js` va ahora de x −61,25 a −46. La boca oeste tiene suelo continuo (`boca42`).
4. **Asfalto:** el color común pasa de `0x55595e` a `0x767470`; si creáis calzada nueva, usad este.
5. **Horizonte:** `city.horizonte` solo es visible en perspectiva; el plano lejano de la cámara es de 14 000 m.
6. **Alturas de fachada:** `plantas=n` en `fachadas.txt` fija las plantas comprobadas en la calle. Tras editarlo, `python3 audit/urbano/documental/compilar.py`.

## Recuperar lo anterior
`gate()` sigue en `urban.js`. El resto está en el commit 1f5e2c2.

## Modelos
`fase2/entrega/modelos` (GLB), `optimizados` (Meshopt, sin reducir geometría) y `maestros` (Blender). Regenerar: `fase2/fuente/exportar.mjs`, `real/fuente/maestros.py`, `fase2/fuente/porta_glb.py`, `fase2/fuente/optimizar.mjs`. No hay LOD por malla: las piezas menudas se ocultan a partir de 300 m de encuadre.
