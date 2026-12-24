# Entrega para Astra · Operación Misericordia Real

Orden de lectura: `INFORME.md`, este documento, `CAMARA-TERCERA-PERSONA.md`.

## Piezas nuevas

| Archivo | Qué hace | En escena |
|---|---|---|
| `mise41/orilla41.js` | Monta la orilla | Grupo `Orilla_Misericordia`: `Orilla_suelo`, `_bordillos`, `_edificios`, `_cierres`, `_paseo`, `_mobiliario`, `_barreras`, `_malla`, `_senales_rotulos` |
| `mise41/suelo41.js` + `.json` | Calzada, aceras, vados, marcas | generado por `mise41/fuente/suelo.py` |
| `mise41/poniente41.json` | LU-540 y paseo hasta el borde del mapa | generado por `mise41/fuente/poniente.py` |
| `mise41/edificios41.js`, `entorno41.js` | 17 edificios, cierres, paseo, mobiliario, árboles | — |
| `mise41/ambito41.js` | Qué dibujo antiguo se retira y dónde | — |
| `mise41/tercera.js`, `colision.js`, `avatar/` | Vista a pie | — |
| `real/singular41.js` | Mercado, pabellón de piedra, Oficina de Turismo, Benito Galcerán | `Singulares_villa` |
| `real/explanadas41.js` + `.json` | Aparcamiento del supermercado y dársena | `Explanadas_supermercado_estacion` |

`Orilla_barreras` no se ve: impide que el personaje caiga a la escollera por los huecos de la cadena.

Modelos en `mise41/entrega/`: `modelos` (GLB), `optimizados` (Meshopt, una llamada por pieza), `maestros` (Blender 5.3), `visor.html`. Coordenadas del juego, Y arriba. Cada GLB lleva su `posicion_juego`.

## Necesita vuestro trabajo

1. **Calzada 13,7 cm más baja que la acera** en la orilla (cota −0,059; `calzada41(z)`). Vehículos y peatones siguen con la cota antigua y flotan unos 10 cm sobre el asfalto. `asiento40` solo cubre la villa. Propuesta: que la red use `calzada41` y `ACERA41`.
2. **Red peatonal**: aceras y pasos nuevos no coinciden siempre con las rutas. `suelo41.json` trae `pasos` y `vados` con su certeza.
3. **Aparcamientos**: las plazas de la Cruz Roja y de la LU-540 de poniente están pintadas y vacías. La fila de coches de la Travesía se ha movido a sus plazas reales en `district.js`.
4. **Puntos de interacción**: `mise41/entrega/datos/puntos_interaccion.json`. Los que llevan `aviso` solo muestran un texto. Cines, Cruz Roja, colegios, estación y supermercado esperan sistema.
5. **Cancelas** de aulas, CEIP e IES: dibujadas entreabiertas para poder entrar. Falta la lógica de horario.
6. **Puertas del mercado**: conservan posición y animación; el color pasa a marrón. En la realidad son verjas, no hojas ciegas (`mobiliario35.js`).

## Archivos vuestros que toco

| Archivo | Cambio |
|---|---|
| `world.js`, `start.js`, `opciones38.js`, `style.css` | Entrada a la vista a pie, tecla V y ajustes |
| `escena35.js`, `rutas32.mjs`, `paseo32.js` | Vecinos con esqueleto cerca del personaje, dos rutas afectadas por el paseo |
| `urban.js`, `viarioP0.js`, `tramos.js`, `jardin.js`, `barrio.js`, `district.js`, `urbano25.js` | Retirada del dibujo antiguo dentro del ámbito |
| `norte22.json` | Alturas de 196865779 |
| `rotulos39.js` | Las cadenas comerciales muestran un rótulo genérico. El dato de OSM no cambia |

No cambian guardado, economía, IA ni tráfico.

## Pruebas que cambian

- `audit/urbano/ambito.json`: `autorizado41`. La huella del resto se compara con `protegida41.json`.
- `audit/integracion29.mjs`: los puntos M133 y Z528 caen ahora en la escollera y se excluyen.
- `audit/grafico38/referencia.json`: tres miniaturas nuevas de la capilla, porque su entorno cambia. `navegador.mjs` admite `--solo=capilla`.
- Nuevas en `audit/mise41/`: `recorrido.mjs`, `camara.mjs`, `cuadriculas.mjs`.

## Regenerar

```
python3 mise41/fuente/suelo.py && python3 mise41/fuente/poniente.py   # shapely ≥ 2.1, numpy, mapbox_earcut
python3 real/fuente/explanadas.py
npm run build
node mise41/fuente/exportar.mjs /tmp/exp && python3 real/fuente/maestros.py /tmp/exp mise41/entrega   # bpy
node mise41/fuente/optimizar.mjs && node mise41/fuente/visor.mjs     # @gltf-transform/*, meshoptimizer
```

## No fusionar

Edgar pide que esta rama no se una a `main` sin su autorización.
