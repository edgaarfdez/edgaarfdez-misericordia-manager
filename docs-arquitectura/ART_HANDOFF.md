# Entrega para Astra

## Orden

1. `INFORME.md`, después `INVENTARIO.csv`.
2. Diferencia de esta rama contra `claude/revolucion-grafica-0380` (22af2e9).

## Archivos del juego tocados

| Archivo | Cambio |
|---|---|
| `urban.js` | Tercer nivel de detalle, montaje progresivo (`montar`), rótulos y copias más rápidas en `batch()` |
| `siete.js`, `centro15.js`, `norte22.js`, `este27.js`, `marina14.js`, `tramos.js` | Fachadas, medianeras y cubiertas pasan por `constructivo.js` |
| `fachadas_doc.js` | Descripción de fachadas y tipologías inferidas |
| `grafico/superficies.js` | Acabado `L` = ladrillo |
| `paseo32.js` | **Archivo vuestro.** Una condición: la hoja del portal de residentes solo se dibuja mientras se abre. Cerrada, se veía flotando sobre la nueva puerta. Commit aparte |

No cambian simulación, red peatonal, tráfico, guardado, terreno ni calles.

## Para integrar

- `audit/urbano/resultados/puertas.json` y `navegacion.json`: posición real de cada puerta y su conexión. 74 de 1.075 no conectan: 54 sin red cercana, 15 en patio, 3 en ladera, 2 en el borde.
- Propuesta: usar esas puertas como portal de cada vecino en lugar del punto medio del frente.
- Para añadir una fachada: una línea en `fachadas.txt` y `python3 audit/urbano/documental/compilar.py`. La gramática está en su cabecera.

## Herramientas

`audit/arquitectura/`: `nivel2.mjs` (geometría), `tiempo.mjs` y `paseo.mjs` (coste), `cuerpos.py` (volúmenes), `inventario.py`, `exportar.mjs` (GLB).

## Volver atrás

Cada bloque es un commit. En el del Barrio de la Misericordia (00a08c8), `tramos.js` revierte limpio; `ambito.json` y `urbano.test.mjs` dan conflicto y hay que ajustarlos a mano. No se ha probado el juego en ese estado.
