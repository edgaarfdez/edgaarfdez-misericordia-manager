# Las 64 cuadrículas, dentro del juego

Prueba: `node salto/prueba/cuadriculas.mjs Misericordia.html carpeta`. En cada una se carga el entorno, se busca suelo pisable a menos de 60 m del centro, se anda con W, A, D y S y se hace una captura.
**47 cuadrículas se recorren a pie, 16 son ría y 1 (E4) cae en el puente.** Errores en consola: 0. Es un recorrido de muestra, no una revisión visual de cada edificio.


| Cuadrícula | Resultado | Metros andados | Punto (x, z) |
|---|---|---|---|
| A1 | Correcta | 4 | 143, -98 |
| A2 | Correcta | 4 | 185, 6 |
| A3 | Correcta | 3,9 | 226, 92 |
| A4 | Ría: sin suelo pisable cerca del centro | — | — |
| A5 | Correcta | 3,6 | 310, 371 |
| A6 | Correcta | 4 | 351, 420 |
| A7 | Correcta | 4 | 393, 524 |
| A8 | Correcta | 3,8 | 435, 628 |
| B1 | Correcta | 4 | 49, -60 |
| B2 | Correcta | 4 | 90, 44 |
| B3 | Correcta | 2,9 | 132, 132 |
| B4 | Ría: sin suelo pisable cerca del centro | — | — |
| B5 | Correcta | 3,8 | 229, 388 |
| B6 | Correcta | 4 | 257, 458 |
| B7 | Correcta | 4 | 299, 562 |
| B8 | Correcta | 3,9 | 340, 665 |
| C1 | Correcta | 4 | -46, -22 |
| C2 | Correcta | 4 | -4, 82 |
| C3 | Correcta | 4 | 38, 188 |
| C4 | Ría: sin suelo pisable cerca del centro | — | — |
| C5 | Ría: sin suelo pisable cerca del centro | — | — |
| C6 | Correcta | 4 | 163, 496 |
| C7 | Correcta | 4 | 204, 600 |
| C8 | Correcta | 3,8 | 246, 703 |
| D1 | Correcta | 4 | -140, 16 |
| D2 | Correcta | 3,8 | -75, 96 |
| D3 | Correcta | 2,7 | -57, 226 |
| D4 | Correcta | 3,4 | -51, 312 |
| D5 | Correcta | 2,1 | 27, 452 |
| D6 | Correcta | 4 | 68, 534 |
| D7 | Correcta | 4 | 110, 638 |
| D8 | Correcta | 4 | 152, 741 |
| E1 | Correcta | 3,1 | -234, 39 |
| E2 | Ría: sin suelo pisable cerca del centro | — | — |
| E3 | Ría: sin suelo pisable cerca del centro | — | — |
| E4 | Punto de prueba dentro de una pila del puente; no se anda | 0 | -67, 365 |
| E5 | Correcta | 2,2 | -68, 468 |
| E6 | Correcta | 3,9 | -26, 572 |
| E7 | Correcta | 4,1 | 16, 676 |
| E8 | Correcta | 4 | 57, 779 |
| F1 | Correcta | 3,7 | -328, 59 |
| F2 | Ría: sin suelo pisable cerca del centro | — | — |
| F3 | Ría: sin suelo pisable cerca del centro | — | — |
| F4 | Ría: sin suelo pisable cerca del centro | — | — |
| F5 | Correcta | 4 | -162, 506 |
| F6 | Correcta | 3,8 | -120, 610 |
| F7 | Correcta | 4 | -79, 714 |
| F8 | Correcta | 4 | -35, 815 |
| G1 | Correcta | 3,7 | -423, 79 |
| G2 | Ría: sin suelo pisable cerca del centro | — | — |
| G3 | Ría: sin suelo pisable cerca del centro | — | — |
| G4 | Ría: sin suelo pisable cerca del centro | — | — |
| G5 | Correcta | 4 | -256, 544 |
| G6 | Correcta | 4 | -215, 648 |
| G7 | Correcta | 3,7 | -173, 752 |
| G8 | Correcta | 3,8 | -131, 855 |
| H1 | Ría: sin suelo pisable cerca del centro | — | — |
| H2 | Ría: sin suelo pisable cerca del centro | — | — |
| H3 | Ría: sin suelo pisable cerca del centro | — | — |
| H4 | Ría: sin suelo pisable cerca del centro | — | — |
| H5 | Correcta | 4 | -350, 582 |
| H6 | Correcta | 3,3 | -309, 686 |
| H7 | Correcta | 3,9 | -267, 789 |
| H8 | Correcta | 3,9 | -226, 896 |
