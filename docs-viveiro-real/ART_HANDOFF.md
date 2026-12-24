# Entrega para Astra

Orden de lectura: `INFORME.md`, este documento, `real/entrega/datos/puntos_interaccion.json`.

## Piezas nuevas

| Archivo | Qué dibuja | Malla en escena |
|---|---|---|
| `real/aceras40.js` + `.json` | Aceras, bordillos, vados, calzada añadida y marcas | `Aceras_reales`, `Bordillos_reales` |
| `real/explanada40.js` | Explanada de Noriega Varela | `Explanada_Noriega_Varela`, `Enlosado_Noriega_Varela` |
| `real/praza40.js` | Praza Maior. `cota40(x,z)` da la cota pisable | `Praza_Maior` |
| `real/singular40.js` | Concello, estación y supermercado. `puntos40()` | lotes de edificios |
| `real/calzada40.js` | Asiento visual sobre la calzada rebajada | — |
| `real/zonas40.json` | Polígonos del patio de la estación y del entorno del supermercado | — |

Coordenadas del juego en metros, `y = altitud − 4,37`. Los GLB están en `real/entrega/modelos` (Y arriba, sin rotar) y se colocan en la `posicion_juego` que llevan en sus propiedades. Maestros de Blender 5.x en `real/entrega/maestros`.

## Archivos vuestros que toco

- `escena35.js`: un import y una línea, `y-=asiento40(n,x,z)`. Baja vehículos y peatones a la calzada nueva **solo al dibujar**. Rutas y nodos no cambian. Podéis quitarla cuando adoptéis las cotas.

No cambian simulación, guardado, tráfico, red peatonal ni economía.

## Necesita vuestro trabajo

1. **Calzada 10 cm más baja** en la villa (z > 491). Pasar la cota a la red y retirar `asiento40`.
2. **Praza Maior**: hay peldaños y gradas reales. `transitable()` sigue dando el terreno suavizado, con diferencias de hasta 20 cm en los escalones. Usar `cota40`.
3. **Mesas rojas** de `vecinos35.mjs` (líneas 74–76): siguen en medio de la plaza. Propuesta: llevarlas a las terrazas del JSON, que traen mesa, asientos y giro.
4. **Estación**: entrada, cafetería, salida a andenes, nueve puntos de espera y nueve de embarque con posición de autobús. El patio tiene firme continuo, pero la ruta del autobús aún no entra en él.
5. **Supermercado**: punto de acceso, carros y carga.
6. **Portal 195034738** (Irmáns Vilar Ponte 6): puerta real sin nodo peatonal a menos de 18 m. Anotado en `conocidos.json`.

## Pruebas que cambian

| Prueba | Cambio |
|---|---|
| `audit/urbano/ambito.json` | `autorizado40`: explanada, jardín y franja de contacto. El resto de la zona protegida se compara con `protegida40.json`, tomada de 42a6c45 |
| `audit/integracion29.mjs` | En pavimento rehecho se exige acuerdo con el MDT (20 cm) en vez del espesor antiguo. Tres puntos caen sobre mobiliario de la plaza |
| `audit/expansion31.test.mjs` | El suelo al sur del estribo puede ser la explanada nueva |
| `audit/grafico38.test.mjs` | 19 capas de material |
| `audit/grafico38/referencia.json` | Imágenes nuevas. La anterior queda en `referencia-0381.json` |

## Regenerar

```
python3 real/fuente/aceras.py        # shapely, numpy, mapbox_earcut
python3 real/fuente/marcas.py
python3 real/fuente/explanada.py
npm run build
node real/fuente/exportar.mjs /tmp/exp && python3 real/fuente/maestros.py /tmp/exp   # bpy
```
