# Revolución gráfica · entrega para Astra

Rama `claude/revolucion-grafica-0380`. Versión 0.38.1-alpha.1. Contiene `astra/0380-viveiro-autonomo` (9675472) y `claude/assets/viveiro-urbano` (553c279). Sin fusionar.

## Orden de lectura

1. `INFORME-TECNICO.md`: qué cambia y dónde.
2. `DECISIONES.md`: reglas al añadir geometría, farolas o materiales.
3. `LIMITACIONES.md` y `RENDIMIENTO.md`.

## Archivos del juego que se han tocado

| Archivo | Cambio |
|---|---|
| `world.js` | 28 bloques. Luz, sombra y dibujo pasan al motor; cámaras nuevas. Reversibles con `audit/grafico38/world-cambios.json` |
| `urban.js` | `batch()` asigna material y separa copas. Carga progresiva del detalle |
| `start.js` | Opciones gráficas, cámara elegida y número de versión |
| `opciones35.js` | Los ajustes gráficos salen a `opciones38.js`. Quedan población, tráfico y detalle |
| `paseo32.js` | Expone el grupo de personas y vehículos para su sombra |
| `fachadas35.js` | Registra farolas, escaparates y ocupación |
| `landro.js`, `espejo3610.js` | Ría y reflejo |
| `barrio.js`, `canteria.js`, `tramos.js`, `jardin.js`, `apoyo32.js` | Contexto de material y copas |

La simulación, la red peatonal, el tráfico, el guardado y la gestión no cambian.

## Propuestas para Astra

- `interior33.js` precompila los programas de la capilla. El motor intercepta esa llamada para compilar las variantes correctas. No hace falta cambiar nada.
- `paseo32.js` despierta el dibujo con un temporizador de 16 ms. Con la cámara quieta limita el ritmo a unas 30 imágenes. Pedir el siguiente fotograma directamente daría 60.
- El registro de personas podría exponer distancia a la cámara. Permitiría un modelo con más detalle a pie de calle.

## Recuperar

- Volver a la base: rama nueva desde `9675472` o desde `0ec859c`.
- Quitar solo la imagen nueva no es posible con un interruptor: hay que volver a la base.
- El ZIP de entrega lleva fuentes, HTML compilado y un `git bundle` de la rama.
