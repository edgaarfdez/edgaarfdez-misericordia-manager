# Auditoría de la orilla de la Misericordia

A = visto en una foto propia del elemento · B = visto en parte o medido en ortofoto · C = provisional, sin foto.

## 18 cuadrículas

Superficies y piezas por cuadrícula: `CUADRICULAS_18.csv`. Asiento de cada edificio: `ASIENTO_EDIFICIOS.csv` (21 de 21 correctos: ninguno flota ni queda enterrado).

| Cuadrículas | Contenido | Estado |
|---|---|---|
| A1, A2, B1 | Rúa da Misericordia norte, Rúa Viveiro y vivienda | Calles, aceras y cierres rehechos. Los bloques de viviendas conservan la reconstrucción de la operación de arquitectura |
| A3, B2, B3 | IES, polideportivo, escuela infantil, aulas, paseo | Rehecho |
| C1, C2 | Capilla, Pazo, villa, naves, casona, rotonda | Rehecho. La capilla conserva su modelo; cambian óculo, puertas y entorno |
| C3, D2, D3 | CEIP, Cruz Roja, LU-540, aparcamiento | Rehecho |
| D1 | Cines, comienzo del paseo de poniente | Rehecho |
| D4, D5 | Entrada del puente, puente y ría | Solo el empalme. **El puente no se ha tocado** |
| E1, F1, G1, H1 | LU-540 y paseo de poniente hasta el borde del mapa. El resto es ría | Rehecho: calzada, balaustrada, escollera, setos, farolas y arboleda |

## Edificios de la orilla

| Edificio | Frente a la calle | Otros lados |
|---|---|---|
| Villa blanca | A | B lateral, C trasera |
| Nave blanca, talleres | A | C |
| Nave trasera | B | C |
| Casona, casa de la esquina | A | B |
| Cines | A | C |
| Casa de cantería, casa de la galería, garaje | A | C |
| Aulas de infantil, escuela infantil, pabellón verde | A | C |
| CEIP | A | B |
| Cruz Roja | A | B |
| IES, polideportivo | A | C |

Los rótulos son genéricos: «CINES», «CRUZ ROJA» sin emblema, «TALLERES», «SERVICIO», «CENTRO ESCOLAR».

## Edificios de la villa revisados

`INVENTARIO_EDIFICIOS.csv` lista los 723 con su grado y lo hecho en esta operación.

| | Antes | Ahora |
|---|---|---|
| A | 464 | 471 |
| B | 186 | 193 |
| C | 49 | 36 |
| D | 9 | 8 |
| S (singulares) | 15 | 15 |

**196865779**: es un edificio en ladera. Catastro cuenta 12 plantas porque suma los niveles de la cuesta. Los tres cuerpos bajan de 12 a 11, 11 y 9 plantas, y sus dos fachadas están transcritas.

**Rehechos por completo**: Praza de Abastos, pabellón de piedra del Cruceiro, Oficina de Turismo y centro de Benito Galcerán. El pabellón era una caja blanca y es una casa de piedra con arcos.

## Regresión en las 64 cuadrículas

`audit/urbano/auditar.mjs` sobre el estado anterior (8ad1e59) y el actual: 723 y 719 inmuebles. Los 4 que faltan se dibujan ahora en la orilla y tienen su propia comprobación. **Ningún edificio empeora de grado ni gana incidencias.** Los cuatro singulares nuevos salen como «sin huecos» en esa herramienta porque se dibujan aparte.
