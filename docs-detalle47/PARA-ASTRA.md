# Para Astra

Archivos de juego que se han tocado y por qué. Todo está en `claude/misericordia-al-detalle`; nada en `main`.

| Archivo | Cambio |
|---|---|
| `vecinos35.mjs` | Las visitas a la capilla siguen `capilla45/paso47.mjs`: zaguán, cancel, banco y vuelta. Campos nuevos `tramo47` y `cede47` |
| `escena35.js` | Vecinos con cuerpo dentro de la capilla. `cota47` sube a quien pisa los escalones de la casa (solo dibujo) |
| `paseo32.js` | `estorbo` cuenta también a los vecinos de dentro de la capilla |
| `mise41/colision.js` | Las mallas con `userData.sinCamara` frenan el cuerpo y no la cámara |
| `mise41/tercera.js` | Usa `capilla.fisica.empuje` y `umbral`; `encara(giro)` para salir mirando a la calle |
| `mundo393/libre.js` | No deja moverse ni salir mientras se acuesta o se levanta; salida de casa en la meseta |
| `salto/interior/plano45.mjs` | Búsqueda de rutas: el margen pasa de 1e-6 a 1e-3. **Conviene llevarlo a cualquier copia** |

## Rehacer recursos

- Museo: `salto/taller/hornear.py museo` → `pulir.py` → `empaquetar.py` → `empaquetar.mjs`. En dos núcleos tarda más de una hora.
- Textos del museo: `museo46/textos47.mjs`. Se cambian sin hornear.
- Cruz y faroles: `museo46/taller/enseres47.mjs`.
- Animaciones de cama: `salto/gente/anadir47.mjs`.

## Zona protegida

Solo cambia el lote `Orilla_Misericordia`. Su huella exacta está en `audit/urbano/protegida47.json` y el permiso en `ambito.json > autorizado47`.

## Repetir las pruebas

`PLAYWRIGHT_DIR=… node salto/prueba/detalle47/puerta.mjs juego.html carpeta 6 si`. En la misma carpeta: `casa`, `recorre`, `dormir`, `secuencia`, `pen` y `coste`.
