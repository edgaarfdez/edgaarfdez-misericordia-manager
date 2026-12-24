# Informe de rendimiento · Operación Viveiro Fluido

24 de diciembre de 2026. Antes: `1f5e2c2` (Misericordia Real), la versión jugable más avanzada al empezar. Después: `efb89e6`.
Mismo contenido, misma población y mismo tráfico. Cada tabla dice de dónde salen sus cifras.

## 1. Hardware real: MacBook Air M3

Chrome 159, lienzo de 1800 × 999, perfil Alto a resolución fija, de día, 172 vecinos.

**Ráfagas sin sincronía vertical.** Las dos versiones en la misma página, cinco ráfagas alternas de 40 fotogramas, mediana en milisegundos por fotograma. Mide CPU y GPU juntas.

| Vista | Antes | Después | Cambio |
|---|---:|---:|---:|
| iso capilla | 8,65 | 8,33 | -4 % |
| iso puente | 10,04 | 9,30 | -7 % |
| iso plaza | 12,84 | 10,49 | -18 % |
| iso noriega | 13,95 | 11,35 | -19 % |
| iso francisco | 14,01 | 10,28 | -27 % |
| iso estación | 9,91 | 8,97 | -9 % |
| a pie capilla | 9,08 | 8,34 | -8 % |
| a pie puente | 10,55 | 9,24 | -12 % |
| a pie plaza | 11,63 | 9,04 | -22 % |
| a pie noriega | 10,94 | 8,63 | -21 % |
| a pie francisco | 12,53 | 8,53 | -32 % |
| a pie estación | 11,19 | 8,99 | -20 % |

**Juego normal a 60 Hz**, cinco segundos girando la cámara; la travesía dura 30 s y cruza la villa a unos 28 m/s, más rápido que un coche en ciudad. Una pasada por versión.

| Vista | FPS antes | 1 % bajo antes | Peor ms antes | FPS | 1 % bajo | Peor ms |
|---|---:|---:|---:|---:|---:|---:|
| iso capilla | 58,8 | 19,5 | 68,4 | 60,0 | 53,4 | 18,8 |
| iso puente | 58,8 | 20,1 | 50,0 | 60,0 | 53,5 | 18,7 |
| iso plaza | 60,0 | 53,8 | 18,6 | 59,8 | 42,4 | 33,3 |
| iso noriega | 60,0 | 53,5 | 18,7 | 60,0 | 53,7 | 18,7 |
| iso francisco | 60,0 | 53,5 | 18,7 | 60,0 | 53,6 | 18,7 |
| iso estación | 60,0 | 53,5 | 18,7 | 60,0 | 53,6 | 18,7 |
| a pie capilla | 57,8 | 15,0 | 116,2 | 60,0 | 53,5 | 18,7 |
| a pie puente | 60,0 | 53,3 | 18,8 | 60,0 | 53,5 | 18,7 |
| a pie plaza | 58,2 | 29,0 | 35,4 | 60,0 | 53,4 | 18,8 |
| a pie noriega | 57,8 | 26,2 | 48,0 | 60,0 | 53,5 | 18,7 |
| a pie francisco | 57,0 | 21,6 | 52,0 | 60,0 | 53,5 | 18,7 |
| a pie estación | 56,8 | 22,3 | 50,0 | 60,0 | 53,4 | 18,8 |
| a pie travesía | 59,8 | 40,7 | 50,0 | 60,0 | 53,4 | 18,8 |

La pantalla limita a 60. El temporizador de GPU de Chrome en Metal dio cifras incoherentes con la sincronía activa (más de 16,7 ms por fotograma a 60 FPS), así que no se usan.

## 2. Entorno sin GPU: coste de CPU

Contenedor de dos núcleos, dibujo de WebGL anulado, 1600 × 900, 240 fotogramas por vista. Sirve para comparar versiones; **no son FPS**. El ruido entre pasadas ronda ±15 %: casco, estación y panorámica quedan sin cambio apreciable en tiempo medio.

| Vista | CPU media ms | CPU P95 ms | Llamadas | Triángulos (miles) | KB subidos por fotograma |
|---|---|---|---|---|---|
| iso capilla | 5,74 → 4,41 | 16,1 → 8,6 | 125 → 116 | 229 → 227 | 263 → 215 |
| iso rotonda | 4,82 → 3,79 | 11,8 → 7,3 | 131 → 121 | 258 → 257 | 271 → 222 |
| iso cines | 3,25 → 2,19 | 8,5 → 4 | 53 → 48 | 126 → 125 | 218 → 165 |
| iso ria | 3,57 → 2,09 | 10,5 → 3,8 | 66 → 50 | 403 → 400 | 3605 → 204 |
| iso puente | 3,06 → 1,91 | 8 → 4 | 59 → 48 | 121 → 117 | 3583 → 228 |
| iso noriega | 3,97 → 2,17 | 10 → 4 | 62 → 53 | 486 → 483 | 4102 → 213 |
| iso plaza | 3,86 → 3,65 | 6 → 6,1 | 193 → 180 | 571 → 572 | 368 → 251 |
| iso casco | 2,74 → 2,95 | 4,2 → 5,3 | 58 → 51 | 352 → 351 | 366 → 249 |
| iso francisco | 1,99 → 1,96 | 3,2 → 4,6 | 61 → 58 | 359 → 358 | 329 → 250 |
| iso estacion | 3,82 → 4,09 | 5,9 → 7 | 68 → 55 | 326 → 322 | 3946 → 487 |
| iso panorámica | 4,28 → 4,44 | 10,8 → 7,3 | 174 → 171 | 1205 → 1187 | 4627 → 470 |
| pie capilla | 4,17 → 3,82 | 7,6 → 6 | 96 → 90 | 281 → 279 | 774 → 726 |
| pie rotonda | 3,92 → 3,18 | 8,8 → 5,6 | 139 → 140 | 936 → 935 | 4882 → 734 |
| pie cines | 3,3 → 1,99 | 8,5 → 3,3 | 60 → 52 | 187 → 184 | 2076 → 159 |
| pie ria | 3,88 → 3,52 | 7,1 → 6,5 | 152 → 146 | 894 → 891 | 2617 → 735 |
| pie puente | 4,08 → 3,94 | 7,2 → 6,7 | 164 → 158 | 912 → 910 | 2654 → 735 |
| pie noriega | 2,92 → 2,49 | 5,8 → 4,4 | 70 → 64 | 472 → 468 | 4120 → 620 |
| pie plaza | 3,2 → 2,94 | 6 → 4,7 | 93 → 85 | 734 → 727 | 727 → 622 |
| pie casco | 5,21 → 2,91 | 9 → 4,8 | 87 → 85 | 718 → 715 | 711 → 625 |
| pie francisco | 3,69 → 3,11 | 8,4 → 4,9 | 107 → 104 | 1006 → 1005 | 4725 → 619 |
| pie estacion | 4,58 → 5,45 | 8,3 → 9 | 218 → 214 | 928 → 925 | 4204 → 735 |
| pie travesía | 7,9 → 7,48 | 22,4 → 15,7 | 215 → 207 | 1174 → 1130 | 6268 → 847 |

**Tirones en la travesía** (1.800 fotogramas, dos pasadas por versión, `datos/travesia.txt`)

| | Antes | Después |
|---|---:|---:|
| P95 | 17,6 y 24,3 ms | 13,7 y 15,1 ms |
| P99 | 43,4 y 120 ms | 21,3 y 21,6 ms |
| Fotogramas de más de 33 ms | 30 y 66 | 3 y 2 |

**Multitud** (Praza Maior, P99 del fotograma, dos pasadas)

| Vecinos | Antes | Después |
|---|---:|---:|
| 150 | 8,6 y 8,9 ms | 7,0 y 6,6 ms |
| 500 | 15,2 y 16,4 ms | 8,0 y 9,4 ms |
| 600 | 15,5 y 16,2 ms | 7,7 y 8,5 ms |

El juego admite 600 vecinos como máximo; al pedir 1.000 se queda en 600.

**Memoria y arranque**

| | Antes | Después |
|---|---:|---:|
| Memoria JS en la Praza | 661 MB | 505 MB |
| Tras visitar siete zonas | 726 MB | 540 MB |
| Geometría | 441 MB | 317 MB |
| Arranque hasta poder jugar, en este entorno | 26,4 s | 9,9 s |

## 3. Renderizado por software: sobredibujo e imagen

| Vista | Capas sombreadas por píxel, antes | Después |
|---|---:|---:|
| iso plaza | 4,52 | 1,53 |
| iso francisco | 4,92 | 1,99 |
| iso estación | 2,82 | 2,23 |
| a pie plaza | 4,32 | 1,50 |
| a pie francisco | 4,61 | 1,55 |
| a pie estación | 3,17 | 1,62 |
| a pie puente | 4,93 | 3,18 |
| a pie capilla | 3,88 | 3,19 |

Las gráficas de Apple ya descartan parte de ese trabajo. En una gráfica de PC el beneficio debería ser mayor: **es una estimación, sin medir**.

**Imagen.** 27 vistas comparadas píxel a píxel. Tras los cambios de GPU y memoria la diferencia máxima media fue de 0,005 niveles sobre 255. Después, el grano de la textura pasó a calcularse por edificio también en los niveles medio y lejano, y la diferencia sube hasta 1,6 niveles: cambia el dibujo fino del revoco, no el color ni la forma. A cambio, ya no salta al acercarse.

## 4. Estabilidad

- Sesión simulada de 60 minutos con 300 vecinos y recorrido continuo (216.000 fotogramas, 60 horas de reloj del juego): memoria entre 435 y 512 MB sin tendencia, texturas en meseta desde el minuto 30, ningún vecino bloqueado, ningún error. **Es acelerada y sin dibujar: no equivale a una hora real jugando.**
- Las pruebas de 1 y 2 horas reales quedan pendientes.

## 5. Pruebas de regresión

`npm test` 160 de 160 · urbanas 10 de 10 · regresión gráfica del proyecto sin fallos · recorridos a pie 47 de 47 tramos.

## 6. Sin medir

Gráficas de PC, equipos modestos, móviles, mando, latencia de entrada, 0,1 % bajo en hardware real, procesiones completas e interiores.
