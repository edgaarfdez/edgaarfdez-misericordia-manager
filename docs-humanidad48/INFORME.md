# Operación Humanidad Realista · 0.48

Base: `main` b221adc. Rama: `claude/humanidad-realista`. Copia de `main` anterior: `backup/main-antes-humanidad-048`.

## Hecho

- **Biblioteca `humanidad48/`**: piel fotográfica, ojos, dientes, pestañas, 15 peinados y 20 prendas y calzados, ajustados a 7 tallas (hombre, mujer, robusto, mayor, mayora, adolescente, niño) y a los rostros existentes.
- **Sustitución en el juego**: protagonista, familia, vecinos, visitantes, cortejo de ensayo, portadores, banda, público, motoristas y ciclistas. A pie y en isométrica.
- **Vecinos**: conservan id, nombre, agenda e interacciones. El aspecto sale de su id, edad, oficio y estación. En una muestra de 500 no hay aspectos repetidos en más de dos casos.
- **Protagonista**: mismos ocho personajes e ids. Se añaden peinados y conjuntos al probador; el personaje propio también puede cambiar de ropa.
- **Animación**: se reutilizan los clips. Corregidos hombros, pulgares, brazos cruzados, manos dentro de la ropa y altura de los pies sobre el pavimento (solo dibujo).
- **Sombras**: el sesgo de la sombra móvil equivalía a 1,6 m y ninguna persona proyectaba sombra. Corregido, y añadida una mancha de contacto.

## Rendimiento

`node humanidad48/prueba/mide48.mjs`, mismo guion, calidad Alta, 300 fotogramas. CPU del hilo principal con el dibujo anulado; media de las pasadas 1, 3 y 4 de la versión nueva y de las cuatro de `main`. Una pasada de la nueva, la segunda, salió más lenta (hasta 6,5 ms en «Plaza 60») con los mismos contadores y se excluye de la media.

| Vista | Antes ms | Ahora ms | Llamadas | Miles de triángulos |
|---|---|---|---|---|
| Plaza, isométrica 26 | 3,1 | 3,4 | 109 → 132 | 450 → 457 |
| Plaza, isométrica 60 | 4,4 | 4,8 | 302 → 253 | 796 → 702 |
| Casco, isométrica 140 | 4,5 | 4,3 | 351 → 302 | 1513 → 1428 |
| Plaza, a pie | 5,6 | 5,5 | 317 → 342 | 1759 → 1607 |
| Calle, a pie | 7,3 | 6,5 | 425 → 421 | 2165 → 1895 |
| Capilla, a pie | 3,3 | 3,6 | 120 → 116 | 472 → 490 |

- Memoria de JavaScript: 659 → 746 MB en esa medición, antes de liberar las copias de piel. Después, con otro guion, los búferes quedan en 584 MB frente a 514 MB.
- **No medido**: FPS, memoria de vídeo ni temperatura en una gráfica o un móvil reales. Las medidas son anteriores a los últimos retoques de brazos, banda y portadores.

## Pruebas

- `npm test`: 253 correctas. Salto: 11. Armario nuevo: 6. Partida completa: 29 de 29.
- Regresión gráfica: «Sin fallos», sin cambiar referencias. Se pasó antes del último ajuste de brazos.
- `audit/grafico38/world-cambios.json` recoge las dos líneas nuevas de `world.js`, como exige su contrato.

## Pendiente

- Quien va de hábito en la procesión (filas y guía) conserva el volumen provisional: no se ha inventado la túnica.
- Las andas de la salida procesional no se ven a pie. Ya ocurría en `main`.
- Los motoristas pueden cruzarse con la comitiva. Ya ocurría en `main`.
- Algunos vecinos en escalones pueden quedar unos centímetros altos o bajos cuando están lejos.
- No hay marcas comerciales ni personas reales.
