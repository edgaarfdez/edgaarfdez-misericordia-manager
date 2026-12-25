# Fluidez Total · 0.39.0-alpha.1 · informe

25 de diciembre de 2026. Rama `claude/039-fluidez-total`, sobre `claude/optimizacion` (29cafb3: 0.38.3 más las optimizaciones y la capilla de la fase 4). Sin fusionar con `main`.

**Estado:** alfa jugable. Las fases A, B, D y H están hechas. C, E, F y G, en parte: el detalle está en `CONTINUIDAD.md`. **Falta medir con gráfica real**, así que los objetivos de 60 y 120 imágenes por segundo no están ni cumplidos ni descartados.

## Cómo se ha medido

| Tipo de prueba | Dónde | Qué vale |
|---|---|---|
| Automatizada | Node, sin navegador | Reglas del juego, guardado, contratos de archivos |
| Procesador | Chrome con el dibujo anulado, 2 núcleos | Comparar versiones y zonas |
| Dibujo por software | Chrome sin gráfica (SwiftShader) | Ver la imagen y comparar. No son FPS |
| Gráfica real | **No realizada en la 0.39** | Pendiente en el Mac de Edgar |

Tampoco hay medidas de temperatura, batería, móvil, Windows ni mando.

## Auditoría inicial de la 0.38.3

1. El menú no aparecía hasta que toda la villa estaba construida: 12 segundos con la página en blanco o bloqueada.
2. El HTML pesaba 54,6 MB. De ellos, 12,6 MB eran el interior anterior de la capilla, que se construía y luego se ocultaba.
3. Al abrir la capilla se encendían luces nuevas. Cambiar el número de luces obliga a recompilar los materiales de toda la villa.
4. Cada manzana que llegaba rehacía el arbolado entero y la tabla de farolas.
5. Vecinos y vehículos se dibujaban a los 20 pasos por segundo de la simulación, sin intermedios.
6. La vista isométrica no podía pasar de unas 60 imágenes por segundo por un temporizador.
7. El protagonista elegía un clip y ajustaba su velocidad. Los pies patinaban 16 cm por metro andando.

## Antes y después

Mismo equipo, mismos guiones. Tres pasadas en el arranque.

| Medida | 0.38.3 | 0.39.0 α1 |
|---|---|---|
| Menú visible | 11,9–12,9 s | 0,17–0,19 s |
| Menú responde | 14,2–15,3 s | 0,21–0,23 s |
| Desde pulsar «Nueva partida» en cuanto se puede hasta estar dentro | 2,1 s | 9,1–9,5 s |
| **Total hasta estar dentro** | **16,3–17,5 s** | **9,4–9,7 s** |
| Tamaño del HTML | 54,6 MB | 28,7 MB |
| Abrir la capilla, primera vez, procesador | 1.415–1.530 ms | 19 ms |
| Abrir la capilla, primera vez, dibujo por software | 3,4 s o más | 0,6–0,95 s |
| Abrirla otra vez, dibujo por software | — | 21 ms |
| Llegar a una zona en isométrica, peor fotograma | 267 ms | 102 ms |
| Llegar a una zona a pie, peor fotograma | 245 ms | 38 ms |
| Isométrica, 64 celdas: media / p95 | 2,79 / 6,72 ms | 2,44 / 5,13 ms |
| A pie, 51 celdas: media / p95 | 4,35 / 8,84 ms | 4,00 / 7,56 ms |
| Travesía a pie de la villa: p95 / p99 | 13,3 / 17 ms | 13,4 / 18 ms (igual, dentro del ruido) |
| Memoria JavaScript, media de 64 celdas | 528 MB | 472 MB |

**El objetivo de 2 segundos se cumple para el menú, no para jugar.** Si se pulsa «Nueva partida» nada más abrir, se esperan unos 9 segundos en este equipo, con el porcentaje a la vista. Parte de ese tiempo es dibujo por software. En el Mac debería ser menos, pero no está medido.

## Estrés

| Vecinos en la Praza Maior | Fotograma medio | p95 | p99 |
|---|---|---|---|
| 100 | 2,5 ms | 3,5 | 4,7 |
| 250 | 3,0 ms | 4,5 | 5,5 |
| 500 | 3,7 ms | 6,1 | 7,5 |
| 1.000 | 5,8 ms | 10,6 | 12,4 |

- El coste por vecino es el mismo que en la 0.38.3. Lo nuevo es que se admiten 1.000 y que se mueven interpolados.
- Quince minutos de juego a pie con 300 vecinos: p99 de 13 a 16 ms, memoria entre 428 y 527 MB sin tendencia al alza, cero vehículos bloqueados y cero errores.
- Las geometrías en la gráfica suben de 254 a 573 en esa sesión. Se ha comprobado que nunca superan las que hay en la escena: se cuentan al verse por primera vez. No es una fuga.

## Regresión

| Prueba | Resultado |
|---|---|
| `npm test` | 160/160 y 21/21 |
| `npm run test:urbano` | 10/10 |
| `npm run test:grafico` (12 lugares, tres horas, lluvia, cámaras y perfiles) | Sin fallos, con el archivo entregado |
| Recorridos a pie con el controlador real | 57/57 tramos |
| Cuerpo del protagonista | 16/16 |
| Partida guardada en la 0.38.3 y abierta en la 0.39 | 27 apartados; solo cambia el reloj de la ciudad, que sigue corriendo |

Tres comprobaciones del protagonista se han actualizado: esperaban un clip con nombre y ahora la marcha es una mezcla por velocidad.

**Error propio encontrado y corregido.** Al dejar una sola luz fija, la fachada de la capilla se apagaba de noche con el tejado abierto. Ninguna prueba automática lo vio; salió al comparar capturas. Ahora hay dos luces fijas y la imagen coincide de día y de noche (`capturas/capilla-antes-y-despues.jpg`).

## Atlas de las 64 cuadrículas

`mapa-calor.html`, con los datos en `datos/atlas.json`. Prioridad alta: A1, H6 y H7. Media: 19. Baja: 42. En H6, H7 y F8 el coste viene de levantar las manzanas vecinas al girar la cámara, no de dibujar. En 13 celdas no hay suelo pisable cerca del centro. El atlas, el estrés y la marcha se midieron con la compilación previa al último arreglo de luces de la capilla; arranque, cubierta y regresión gráfica, con la entregada.

## Entregables del encargo

| N.º | Entregable | Dónde |
|---|---|---|
| 1–3 | Juego, código y rama | `Misericordia.html`, rama `claude/039-fluidez-total` |
| 4, 5, 12, 13 | Auditoría, comparación, estrés y regresión | Este informe |
| 6 | Motor | `MOTOR.md` |
| 7 | Animaciones | `ANIMACIONES.md` |
| 8, 9 | Marcha, vídeo y capturas | `MARCHA.md`, `capturas/` |
| 10, 11 | Atlas y mapa de calor | `mapa-calor.html` |
| 14 | F3 | En el juego, tecla F3; `capturas/panel-f3.jpg` |
| 15, 17, 18 | Pendientes, recuperación y siguiente versión | `CONTINUIDAD.md` |
| 16 | Cambios | `CHANGELOG.md` de la raíz |
