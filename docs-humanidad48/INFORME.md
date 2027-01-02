# Operación Humanidad Realista · 0.49

Base: `main` b221adc, integrada después con «Viveiro al milímetro» (c221949). Rama: `claude/humanidad-realista`. Copia de `main` anterior: `backup/main-antes-humanidad-049`.

## Hecho

- **Biblioteca `humanidad48/`**: piel fotográfica, ojos, dientes, pestañas, 15 peinados y 20 prendas y calzados, ajustados a 7 tallas (hombre, mujer, robusto, mayor, mayora, adolescente, niño) y a los rostros existentes.
- **Sustitución en el juego**: protagonista, familia, vecinos, visitantes, cortejo de ensayo, portadores, banda, público, motoristas y ciclistas. A pie y en isométrica.
- **Vecinos**: conservan id, nombre, agenda e interacciones. El aspecto sale de su id, edad, oficio y estación. En una muestra de 500 no hay aspectos repetidos en más de dos casos.
- **Protagonista**: mismos ocho personajes e ids. Se añaden peinados y conjuntos al probador; el personaje propio también puede cambiar de ropa.
- **Animación**: se reutilizan los clips. Corregidos hombros, pulgares, brazos cruzados, manos dentro de la ropa y altura de los pies sobre el pavimento (solo dibujo).
- **Sombras**: el sesgo de la sombra móvil equivalía a 1,6 m y ninguna persona proyectaba sombra. Corregido, y añadida una mancha de contacto.

## Rendimiento

`node humanidad48/prueba/mide48.mjs`, mismo guion, calidad Alta, 300 fotogramas por vista. Milisegundos de CPU del hilo principal por fotograma, con el dibujo anulado. Medias de todas las pasadas, sin excluir ninguna. La máquina tiene ruido: una misma vista varía hasta 2–3 ms entre pasadas.

| Vista | b221adc → 0.49 previa (4 pasadas) | c221949 → 0.49 final (2 pasadas) | Llamadas (final) | Miles de triángulos (final) |
|---|---|---|---|---|
| Plaza, isométrica 26 | 3,1 → 3,6 | 3,3 → 5,0 | 145 → 168 | 509 → 517 |
| Plaza, isométrica 60 | 4,4 → 5,3 | 5,4 → 6,9 | 304 → 242 | 796 → 686 |
| Casco, isométrica 140 | 4,5 → 4,6 | 5,9 → 5,4 | 353 → 296 | 1513 → 1418 |
| Plaza, a pie | 5,6 → 5,5 | 6,2 → 5,7 | 352 → 368 | 1832 → 1661 |
| Calle, a pie | 7,3 → 6,5 | 8,3 → 6,8 | 463 → 450 | 2236 → 1935 |
| Capilla, a pie | 3,3 → 3,8 | 3,6 → 3,7 | 137 → 133 | 486 → 503 |

La isométrica cercana salió más lenta, así que se repitió alternando las dos vistas cuatro veces en la misma sesión: 3,9 → 4,2 ms a 26 y 4,8 → 4,8 ms a 60. El perfil no muestra funciones nuevas entre las más caras. Conclusión: a pie en calle mejora; la isométrica muy cercana cuesta algo más.

- Memoria de JavaScript: 659 → 746 MB en esa medición, antes de liberar las copias de piel. Después, con otro guion, los búferes quedan en 584 MB frente a 514 MB.
- **No medido**: FPS, memoria de vídeo ni temperatura en una gráfica o un móvil reales.

## Pruebas

- Sobre la versión final, ya integrada con «Viveiro al milímetro»: `npm test` 259 correctas, salto, armario y milímetro 23, partida completa 29 de 29.
- Regresión gráfica: «Sin fallos» en los doce lugares antes del último ajuste de brazos, y otra vez sobre la versión final en capilla, plaza y calle. Referencias sin cambiar.
- No se ha pasado `test:urbano`: no se ha tocado la geometría de la villa.
- `audit/grafico38/world-cambios.json` recoge las dos líneas nuevas de `world.js`, como exige su contrato.

## Pendiente

- Quien va de hábito en la procesión (filas y guía) conserva el volumen provisional: no se ha inventado la túnica.
- Las andas de la salida procesional no se ven a pie. Ya ocurría en `main`.
- Los motoristas pueden cruzarse con la comitiva. Ya ocurría en `main`.
- Algunos vecinos en escalones pueden quedar unos centímetros altos o bajos cuando están lejos.
- No hay marcas comerciales ni personas reales.
