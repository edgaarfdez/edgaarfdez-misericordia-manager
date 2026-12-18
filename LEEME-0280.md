# Misericordia Manager 0.28.0 · Operación Viveiro Altimetría

Rama `v0.28.0/altimetria-real`, creada desde `integracion/v0.26.0-astra-claude` (2a32335), la última versión integrada verificable. Antes de empezar se le añadieron las dos correcciones finales de la 0.25.0 que la integración 0.26.0 no recogía: 65dbab3 (paso inferior y Xardíns de Noriega Varela) y 3836a17 (rampa, árbol de la capilla, cierre del colegio, Pastor Díaz y huerta de las Concepcionistas). La rama de Astra `astra/operacion-viveiro-0270-d8-e8-a8` no se ha tocado. No se ha modificado `main` ni `develop`.

El mapa deja de ser una superficie plana con una rampa artificial `H(z)`. El terreno, las calles, los muelles, el puente y el asiento de cada edificio salen del Modelo Digital del Terreno del IGN.

## 1. Datos topográficos

| Conjunto | Uso | Vuelo | Paso | CRS / alturas | Licencia | sha256 del original |
|---|---|---|---|---|---|---|
| MDT50cm 3.ª cobertura, hoja `MDT50CM-ETRS89-H29-0008-7-1-COB3-V1` | Construcción (cubre todo el perímetro) | 2024, modelo provisional NPC01 | 0,5 m | EPSG:25829, ortométricas | CC-BY 4.0 scne.es | 94ef87fa…7dba |
| MDT50cm, hoja `0008-6-1` | Margen oeste (no aporta celdas: la 7-1 lo cubre) | 2024 | 0,5 m | EPSG:25829 | CC-BY 4.0 | d9fe9b16…ad05 |
| MDT02 2.ª cobertura, `MDT02-ETRS89-HU29-0008-2-COB2` | Validación independiente y sustitución de artefactos NPC01 | 2015-2016 | 2 m | EPSG:25829, ortométricas | CC-BY 4.0 | 1c8a28af…7236 |
| MDT05 por WCS del IGN (`Elevacion4258_5`) | Solo prueba inicial del proceso; descartado (enteros de 1 m) | 1.ª cobertura | 5 m | EPSG:4258 | CC-BY 4.0 | a0c8bcbc…8375 |

Origen: Centro de Descargas del CNIG, https://centrodedescargas.cnig.es/CentroDescargas/modelos-digitales-elevaciones, 18-12-2026. Las sumas completas están en `geo/altimetria/fuentes/originales_sha256.json`. No se cargó ninguna nube LiDAR: el MDT50cm ya es la clase suelo de la 3.ª cobertura y la nube no aportaba más para el terreno.

Los originales (57-133 MB) no se guardan en el repositorio. `geo/altimetria/recortar.py` los recorta a E 612600-613555 y N 4834960-4835835, es decir, al mapa aprobado con un margen de 20 a 27 m. Esos recortes quedan fuera de Git (`.gitignore`).

`geo/altimetria/procesar.py` hace lo siguiente:

1. Reproyecta, aunque los datos ya llegan en 25829.
2. Remuestrea a 1 m por media de 2 × 2 celdas.
3. Compara con el MDT02. Donde el MDT50cm provisional queda más de 1 m por encima, sustituye las celdas por el MDT02, con 2 m de margen. Son 48 680 m² de edificios, copas y vehículos clasificados como suelo en NPC01.
4. Rellena vacíos (no quedó ninguno).
5. Guarda `altimetria/terreno.bin`: int16 en cm, diferencias por fila y zlib, 635 KB.

Excepción comprobada: las dos coberturas clasifican el tablero del Puente de la Misericordia como suelo, y es su perfil real.

## 2. Sistema de referencia único

- **Juego**: x = .362·ΔE + .93218·ΔN y z = .93218·ΔE − .362·ΔN, con ΔE = E − 612721,259 y ΔN = N − 4835578,943 (ETRS89 / UTM 29N). Es la misma rotación del atlas. La ida y vuelta tiene menos de 5 mm de deriva en todo el mapa.
- **Altura**: y = altitud ortométrica − **Y0**, con Y0 = 4,37 m. La lámina de agua del juego, a y = −4,37, queda así al nivel medio del mar en Alicante. Es una referencia media, no una marea instantánea. No hay batimetría: el lecho del juego no se ha tocado.
- **Escala**: 1 m = 1 unidad, igual en vertical y en horizontal, sin ninguna exageración.
- **Blender**: X = x, Y = −z, Z = y (glTF). Las fórmulas van como propiedades de la escena en `Viveiro-Altimetria-0280.blend`.
- **Modelo y mundo**: los generadores siguen produciendo la geometría con la rasante histórica `H(z)`, que se conserva tal cual, como pide el contrato de mapa. El paso a mundo suma `corrección(x, z) = suelo(x, z) − H(z)`.

## 3. Sistema global de alturas (`altimetria_nucleo.mjs`, `altimetria.js`)

El mismo código sirve al juego, a las pruebas de Node y a los scripts de validación. Ofrece estas funciones:

- `suelo(x, z)` devuelve la y del terreno dibujado.
- `altitud(x, z)` devuelve la altitud del MDT a 1 m.
- `transitable(x, z, nivel)` devuelve la superficie por la que se camina. Distingue el nivel superior (tablero del puente) del inferior (túnel del paso inferior) y conoce las rampas.
- `niveles(x, z)`, `pendiente(x, z)` y `perfil(a, b)`.
- `apoyo(huella, 'min' | 'media' | 'max')`, `rigido…` y `anclaPuente()`.

El terreno dibujado es una única red triangulada de 3 m. Los bloques de 12 m que se apartan menos de 10 cm del plano se simplifican, sin grietas entre bloques. Todas las capas del suelo (tierra, aceras, calzadas, plazas, paseos) se recortan contra esa misma red, de modo que conservan su separación de modelo en todo punto: ninguna calle flota ni atraviesa el terreno. Cualquier `batch()` nuevo hereda el sistema.

## 4. Qué se adaptó

- **Edificios**: son cuerpos rígidos, siempre verticales, sin escalarse ni inclinarse.
  - Los corrientes (`district`) se asientan en la cota mínima de su huella: la planta baja queda a la vista desde la calle baja y en la calle alta el terreno cubre la parte inferior.
  - Los muros que cruzan la rasante bajan hasta el terreno (cimentación visible). Las obras enterradas, como el túnel, no se tocan.
  - Hay 42 huellas OSM muy grandes en ladera, con más de 5 m de desnivel. En ellas el terreno de la calle alta no pasa del 60 % de la altura, para que nunca cubra la cubierta.
  - Los patios y su cubierta comparten la misma ancla. Las casas de la Misericordia (barrio) también son rígidas.
- **Patrimonio**:
  - Capilla de la Misericordia y sus capas interiores: cota media de su huella. Las luces y el corte del tejado se mueven con ella.
  - Santa María: la cota más alta de la huella, con la escalinata de la fachada calculada sobre el terreno real.
  - San Francisco y su convento: la mediana del MDT sobre el atrio. La escalinata baja hasta la Avenida de Cervantes real.
  - Concepcionistas y Gruta: cota alta del conjunto. Su entorno se adapta al terreno.
  - Porta de Carlos V: cota media. El enlosado de Santa María sigue la rasante real.
  - Los tres tejados desmontables y el interior de Santa María siguen funcionando.
- **Puente**: el tablero sigue el perfil real del MDT, suavizado 12 m. Sube unos 2,3 m hacia el centro y baja hacia Carlos V. Las pilas siguen verticales y nada se deforma hacia el lecho.
- **Paso inferior**: es un cuerpo rígido unido al estribo norte. El suelo del túnel está a 2,73 m de altitud, 3 m bajo el tablero, como en la 0.25.0. Las rampas arrancan a la cota real del muelle y bajan muy poco a poco. El suelo del muelle se recorta en la geometría, así que el hueco ya no depende solo del sombreador y ni los rayos ni las colisiones lo bloquean.
- **Mobiliario y vegetación**: cada pieza pequeña (bancos, farolas, bolardos, troncos, señales) se apoya en bloque sobre el terreno de su centro. Los árboles de `norte22` son rígidos y verticales. Los árboles y el mobiliario de la base van en su propia malla (`Arbolado_y_mobiliario`). Los objetos sueltos del modelo de la capilla (sombras, coches, instancias) se ajustan con `adaptarEscena`.
- **Recorridos**:
  - La línea de ruta, el coche de recorrido, la sonda procesional y el objetivo de la cámara usan `transitable`.
  - La sonda guarda la pendiente del tramo. No hay ninguna mecánica nueva.
  - `altimetria/recorrido_pendientes.json` divide el recorrido de 1347 m en 7 tramos y da su desnivel y sus pendientes media y máxima, para la futura fatiga de los portadores.
- **Cámara**: la isométrica no cambia. La cámara de las 14 vistas probadas queda siempre por encima del terreno y la primera persona sigue desactivada.
- **Conservado**: árbol retirado ante la capilla, carretera ficticia eliminada tras las Concepcionistas, Pastor Díaz recolocado, cierre del colegio y huerta.

## 5. Validación cuantitativa (`audit/altimetria/validar.py` → `altimetria/validacion.json`, `puntos_control.csv`)

Hay 367 puntos de control en tierra: 231 de una malla estratificada de 20 × 20 (los demás nodos caen en el agua o fuera del perímetro) y 136 en las 11 zonas prioritarias. Cada uno lleva identificador, coordenadas del juego, UTM y geográficas, cuadrícula del atlas, tipo de superficie, fuente, altitud de referencia, altitud del juego y diferencia.

La altitud del juego es la cota de la superficie de suelo **dibujada**, medida en el navegador sobre la geometría construida.

| Referencia | n | Error medio | EAM | RMSE | P95 | Máx | > 1 m |
|---|---|---|---|---|---|---|---|
| MDT50cm, celdas procedentes del MDT50cm (construcción) | 342 | −0,049 | **0,126** | **0,198** | 0,277 | 1,532 | 3 |
| MDT50cm, todas las celdas (incluye las sustituidas por artefactos NPC01, donde el MDT50cm mide tejados) | 367 | −0,150 | 0,222 | 0,570 | 1,008 | 7,013 | 19 |
| MDT02 2015-2016, independiente (otro vuelo y otra clasificación) | 367 | −0,070 | 0,192 | 0,373 | 0,696 | 2,454 | 12 |
| Terreno natural abierto (MDT50cm) | 167 | −0,048 | 0,147 | 0,242 | 0,384 | 1,532 | 3 |

Por superficie (frente al MDT50cm): calzada EAM 0,04 m, peatonal 0,07, plaza 0,04 y muelles 0,11. Las tablas por cuadrícula y por zona están en `validacion.json`.

Se cumplen los objetivos internos frente al MDT utilizado: EAM de 0,126 m (≤ 0,25) y RMSE de 0,198 m (≤ 0,50). Los tres errores de más de 1 m en terreno natural tienen explicación:

- **M251 (D5, +1,43 m)**: pieza elevada del paseo de la Ribeira (`paseo14`).
- **Z474 (D7, +1,53 m)**: plataforma del atrio de San Francisco, que es horizontal sobre una ladera real.
- **M300 (H7, −1,07 m)**: talud de las Hortas, suavizado por la red de 3 m.

La coincidencia con el MDT comprueba la implementación; no demuestra por sí sola esa precisión frente al terreno físico.

**Perfiles** (`altimetria/perfiles.json`, sobre los ejes OSM de cada vía, juego frente a MDT50cm):

- **María Sarmiento**: +2,55 m en 40 m (6,4 %), EMC 0,03 m.
- **Avenida de Cervantes**: +12,2 m en 204 m (6,0 %), EMC 0,03 m.
- **Nicolás Cora Montenegro**: −6,9 m en 352 m, EMC 0,03 m.
- **Calexón do Muro**: +9,0 m en 88 m (10,2 %).
- **Tablero del puente hacia Carlos V**: perfil del MDT, EMC 0,18 m.
- **Alfolies y Calexón do Muro**: tienen una EMC mayor (1,7 y 4,4 m) porque su traza OSM cruza escalinatas y edificios que el MDT50cm provisional recoge.

Ninguna pendiente es inventada: todas se miden sobre la misma red.

## 6. Pruebas

| Prueba | Qué comprueba | Resultado |
|---|---|---|
| `npm test` | 29 pruebas: 18 de gestión y 11 nuevas de altimetría. Coordenadas, ejes, escala, valores válidos, continuidad, red frente a fuente, capas que no se atraviesan, agua fija, edificios rígidos sin flotar, puente frente al lecho y perfiles reproducibles | 29/29 |
| `npm run test:viario` | Geometría de los generadores en espacio de modelo | OK |
| `audit/check21.py`, `audit/check22.py` | Sectores de Astra | OK |
| `audit/smoke19.py` | Arranque, HUD, controles, exportación y recuperación | OK |
| `audit/tejados.py` | Tres aperturas independientes, giro, zoom y primera persona desactivada | TODO OK |
| `audit/pruebas28.py` | Conservación de objetos, cámara sobre el terreno, paso inferior libre (6 rayos), niveles superpuestos, tejados, interior de Santa María, herramienta topográfica sin interfaz, rendimiento y consola sin errores | 10/10 |

`audit/pruebas25.py` y `audit/integracion26.py` comprueban cotas absolutas y la igualdad con el HTML de la 0.26.0, así que quedan sustituidas por `pruebas28.py`.

## 7. Rendimiento

Misma máquina y mismas vistas, con Chrome y SwiftShader sin GPU.

| | Base 0.26.0 + 0.25.0 | 0.28.0 |
|---|---|---|
| Carga hasta poder jugar | 4,4 s | 6,8 s |
| Memoria JS | 136 MB | 226 MB |
| Triángulos en escena | 0,70 M | 1,51 M |
| Triángulos dibujados (capilla / casco / general) | 208 k / 183 k / 289 k | 367 k / 527 k / 826 k |
| CPU de dibujo, capilla con y sin tejado (`tejados.py`) | 1,1 / 1,3 ms | 1,1 / 1,2 ms |
| Mediana de fotograma | 16,6 ms | 16,6 ms (limitado a 60 Hz) |
| HTML | 7,10 MB | 7,97 MB |

La regresión de triángulos y memoria se debe al teselado del suelo, necesario para que siga las pendientes. Ya está reducida con la simplificación adaptativa de 12 m, pero sigue siendo significativa. Falta perfilar con una GPU física, igual que en versiones anteriores.

## 8. Blender

`Viveiro-Altimetria-0280.blend` ocupa 55 MB y está en `blender-0280/parte-*`, con `sha256.txt`. Para reconstruirlo: `cat blender-0280/parte-* > Viveiro-Altimetria-0280.blend`.

Se exporta desde el juego compilado y ejecutado (`audit/altimetria/blender28.py`) y contiene:

- La colección *Terreno* (red de 3 m sobre todo el perímetro).
- El *Suelo dibujado del juego*.
- El patrimonio asentado: capilla, puente, Carlos V, Santa María, San Francisco, Concepcionistas y entorno.
- 367 empties de puntos de control con sus propiedades.
- Las curvas de los perfiles.
- Las propiedades de transformación a UTM.

La correspondencia Blender ↔ juego se comprueba con `audit/altimetria/blender28_check.py`: diferencia media de 1 cm y P95 de 16 cm (la capa de tierra va 16 cm bajo el pavimento).

El maestro territorial 0.26.0 (Astra) no se sustituye: `editar*.js` siguen exportando en espacio de modelo (`usarModelo`) y la conversión a mundo está documentada.

## 9. Herramienta de inspección (solo desarrollo)

No tiene botón ni menú; se usa desde la consola:

- `__topografia('altitud' | 'pendiente' | 'malla' | 'cuadricula' | 'diferencia' | 'circulacion' | 'off')`
- `__topografia('clic')`: muestra coordenadas, UTM, altitud, superficie y pendiente del punto pulsado.
- `__topografia('puntos', [[x, z, error]…])`
- `__altimetria.niveles(x, z)`

El modo `diferencia` compara el terreno nuevo con la rasante anterior.

## 10. Limitaciones y pendientes

- **Foto 6** (cambio de nivel con escaleras que bajan a una rotonda): sigue **pendiente de localización**. No se ha inventado su ubicación. Con el terreno real ya aparecen los desniveles; falta modelar esa escalera cuando se identifique el sitio.
- **El MDT50cm es provisional (NPC01)**: se han corregido los artefactos de más de 1 m frente al MDT02, pero puede quedar alguno menor. Cuando el IGN publique la versión definitiva (NPC02/NPC03), basta con repetir `recortar.py` y `procesar.py`.
- **Escalinatas**: se conservan las existentes (Escalinata y Alfolies, San Francisco, fachada de Santa María) y ahora conectan cotas reales. No se han medido el número de peldaños ni las contrahuellas reales por falta de levantamiento; las de los generadores siguen siendo estimadas.
- **Huellas OSM grandes en ladera**: 42 huellas tienen más de 5 m de desnivel. Se asientan con la regla del 60 %; algunas son manzanas escalonadas en la realidad y piden revisión individual.
- **Puente**: el estribo de la Misericordia del modelo llega unos 10 m más al sur que el MDT (zona de marisma, de z 309 a 330). Se mantiene la constante del extremo y no se ha corregido la geometría del puente.
- **Muros de contención y taludes de menos de 3 m de ancho**: la red los suaviza. Los muros modelados siguen siendo objetos propios.
- **Rasantes**: según DESARROLLO-COMUN.md son de Astra. Esta rama debe revisarse con Astra antes de integrarse y no se ha propuesto ni fusionado en `develop`.
- **Pendiente de verificar**: rendimiento con GPU física, colisiones exhaustivas de personajes (no hay personajes caminando en esta versión) y una inspección de campo.

## 11. Reproducir

```
python3 geo/altimetria/recortar.py <MDT50CM…7-1…tif> <MDT02…tif>   # recortes en geo/altimetria/fuentes
python3 geo/altimetria/procesar.py                                     # altimetria/terreno.bin y terreno.json
npm run build && npm test && npm run test:viario
python3 audit/altimetria/validar.py && python3 audit/pruebas28.py
DEST=audit/alt28-post python3 audit/vistas28.py && python3 audit/altimetria/comparar28.py
python3 audit/altimetria/blender28.py && python3 audit/altimetria/blender28_check.py Viveiro-Altimetria-0280.blend   # con bpy
```
