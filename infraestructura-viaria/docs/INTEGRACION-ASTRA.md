# Infraestructura viaria · integración para Astra

Todo está en `infraestructura-viaria/`. No se ha modificado ningún archivo del juego. Base: `astra/0380-viveiro-autonomo` (9eb6ca9).

## Qué usar

| Archivo | Para qué |
|---|---|
| `catalogo/infraestructura.json` | Fuente principal: pasos, plazas, semáforos, detenciones, marcas, mobiliario y las 64 cuadrículas |
| `catalogo/infraestructura.geojson` | Lo mismo en WGS84, para revisarlo en QGIS |
| `catalogo/pintura_a_retirar.json` + `integracion/pintura.mjs` | Quita la pintura antigua que se sustituye. Función pura, no toca los originales |
| `catalogo/propuesta_calzada.json` | 120 zonas (1953 m²) que en la realidad son calzada o aparcamiento y hoy se dibujan como acera |
| `glb/marcas_*.glb` | Marcas viales, un archivo por cuadrícula |
| `glb/kit/*.glb` | 30 modelos, cada uno con `_LOD1` y `_LOD2` |
| `integracion/infraestructura.js` | Cargador de referencia para three.js. Opcional |
| `maestros/mobiliario_viario.blend` | Modelos editables |

## Convenciones

- `juego: [x, y, z]` en metros, en los ejes de `city.json`. `y` es `suelo(x,z)`, sin el espesor del pavimento.
- `apoyo` (semáforos y mobiliario) es la cota medida sobre la malla dibujada. Úsala para colocar la pieza.
- `giro` es la rotación Y de three.js. El frente de cada modelo es +Z.
- `certeza`: **A** medido en la ortofoto; **B** existe, con parte de la geometría deducida; **C** indicio, no usar como dato real.
- `carril`: vía de OpenStreetMap, progresiva en metros y sentido respecto al trazado de la vía.

## Semáforos

Dos cruces y ocho cabezas. Cada cabeza se controla por separado con sus nodos `LUZ_ROJO`, `LUZ_AMBAR` y `LUZ_VERDE`.

```js
const I=await infraestructura({catalogo,base:'infraestructura-viaria/'});scene.add(I.raiz)
I.estado('SF01-V1','rojo')   // rojo · ambar · verde · apagado
```

Las fases reales **no están verificadas**. `trafico34.mjs` puede seguir con las suyas como simulación. La línea de detención del puente está unos 11 m antes del nodo de OpenStreetMap en un sentido y junto a él en el otro: usa `LD01` y `LD02`.

## Pasos de peatones

Cada paso trae `entrada` y `salida` con `borde`, `espera`, ancho, fondo de la zona de espera y la acera más próxima del juego. Para impedir cruces indebidos basta con permitir la calzada solo dentro del rectángulo `borde`–`borde` × `ancho`.

En `PP10`, `PP15` y `PP17` un extremo no encuentra acera del juego a menos de 1,5 m.

## Aparcamiento

Cada plaza trae centro, `giro` con el morro hacia dentro, medidas, `acceso_vehiculo`, `puerta_conductor`, `acera_proxima` y vía. La entrada de la Cruz Roja cruza `PP04` y la salida del muelle cruza `PP08`: es así en la realidad, y el vehículo debe ceder. Donde la malla actual pone acera sobre una plaza real, está en `propuesta_calzada.json`.

`plaza_astra` relaciona las plazas nuevas con E1–E75. Coinciden 62 de las 75, con diferencias de hasta 3 m: si conservas los identificadores, mueve su posición a la nueva. Mientras no lo hagas, llama a `retirarPintura(viario, zonas, {plazasMuelle:false})`.

## Orden recomendado

1. Pasar `viario20.json` por `retirarPintura` y `este27.json` y `lodeiro28.json` por `retirarPinturaEste`.
2. En `entorno291.js`, dejar vacío `franjas` (los dos pasos se sustituyen por PP01 y PP02). Quitar `pintarPasos` de `luz37.js`: sus seis pasos del muelle no aparecen en la ortofoto. Si la red peatonal del muelle depende de ellos, decide antes su recorrido.
3. Retirar los cuatro soportes `traffic_signals` de `mobiliario26`: los sustituyen las ocho cabezas nuevas.
4. Cargar marcas y mobiliario.
5. Adaptar la red peatonal y las plazas. Repetir `sh infraestructura-viaria/validacion/medir.sh` si cambia el terreno o el viario.

Los pasos 1 y 2 están probados en la escena real (`visor.mjs --limpio`). El rendimiento en una tarjeta gráfica real no se ha medido.

## Regenerar

```sh
python3 infraestructura-viaria/fuente/generar.py        # catálogo, GeoJSON y marcas
python3 infraestructura-viaria/fuente/maestros.py       # .blend y modelos (necesita bpy)
sh infraestructura-viaria/validacion/medir.sh           # cotas sobre la escena real (necesita Chrome)
python3 infraestructura-viaria/validacion/validar.py
```

Las correcciones se hacen en `fuente/digitalizacion.py`.
