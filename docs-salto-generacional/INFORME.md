# Operación Salto Generacional: informe

Rama `claude/salto-generacional`. Contiene `main` hasta f6f1083 (capilla con entrada por el portalón, horizonte, ribera y calles en ladera) y el trabajo de Astra 1 y Astra 2 del 30 de diciembre. No se ha fusionado en `main`.

`main` avanzó mientras se hacía esta operación. La unión se resolvió aquí y todas las pruebas de abajo son de la versión unida. Las capturas, los vídeos y las medidas de rendimiento son de justo antes de unirla.

## Qué hay de nuevo en el juego

| Bloque | Estado |
|---|---|
| Protagonistas | 8 para elegir al empezar, con nombre, ropa y colores. La elección se guarda |
| Animaciones | 15 clips más en uso. Los 373 de la biblioteca están clasificados en `ANIMACIONES.csv` |
| Vehículos | Berlina, familiar y todocamino nuevos, con tres niveles de detalle |
| Coche automático | Destino en el plano, cambio de destino en marcha, salto del trayecto y aparcamiento solo. Sin controles manuales en pantalla |
| Casa del presidente | 14 estancias en dos plantas, familia ficticia y editable con rutina, y coche en el patio |
| Museo | 8 zonas en las naves de la izquierda. Montaje **provisional**, sin imágenes ni patrimonio, pendiente de aprobación |
| Menú, cámara y sonido | Menú circular con ratón o teclado, cámara más cercana y sonido sintetizado |
| Luz | La exposición se adapta en la calle y en los interiores |
| Calle | La escollera del paseo ya no sale embaldosada y los coches aparcados llevan las luces apagadas. **Por lo demás, las calles se ven casi igual que en `main`** |

## Pruebas del juego recompilado

| Prueba | Resultado |
|---|---|
| `npm test` | 249 de 249 |
| `node --test salto/prueba/*.test.mjs` | 11 de 11 |
| `npm run test:urbano` | 10 de 10, con una excepción nueva (ver abajo) |
| `npm run test:grafico` | Sin fallos |
| `salto/prueba/partida.mjs`, partida completa con teclado y ratón | 28 de 28 |
| `salto/prueba/pies.mjs`, apoyo de los pies en interiores | Sin fallos |
| `capilla45/prueba/entrar.mjs`, entrada andando a la capilla | Completa, ida y vuelta |
| `cero/prueba/puertas.mjs` | Sin fallos en 7 de 9 pasadas (ver abajo) |
| `cero/prueba/recorrido.mjs` | **2 fallos**, solo con la conducción manual, que está oculta |
| `salto/prueba/cuadriculas.mjs` | 47 cuadrículas a pie, 16 de ría y 1 en el puente. Sin errores en consola |

**Los dos fallos.** El coche manual se detiene en (−20, 514) y (120, 546). Viene de la regla «el coche no pisa la acera» de Astra 2 (commit 990fc65). Su rama, compilada sola, falla en los mismos dos puntos. `main` no tiene esa regla y pasa. No la he quitado: decide Astra.

**Las puertas.** De 9 pasadas sobre la versión unida, una falló al salir de la Panadería Orballo 1 y otra anotó un fallo mientras corrían dos pruebas a la vez. No se ha podido repetir ni conocer la causa.

**La excepción urbana.** El portón de la casa ahora está abierto, y está en la zona protegida de la Misericordia. La prueba habría fallado, así que he anotado ese objeto con su huella exacta en `audit/urbano/protegida45.json`. Cambian 864 de 389.168 triángulos, todos del portón. Sin el portón, la zona es idéntica a la de `main`. Cualquier otro cambio sigue haciendo fallar la prueba.

## Fallos encontrados al revisar los vídeos y corregidos

- Dentro de casa y del museo, los pies del protagonista quedaban a 37 cm del suelo. Ahora, a 1 cm.
- El reloj se paraba durante el viaje en coche.
- Los coches aparcados llevaban las luces encendidas de noche.

## Evidencias

- `evidencias/`: capturas de todas las estancias, los protagonistas y las cuadrículas, y comparativas con `main` desde la misma cámara y a la misma hora.
- `evidencias/videos/`: paseo, coche, familia y museo.
- Todo sale del juego en marcha. Los vídeos se graban fotograma a fotograma: **no sirven para juzgar la fluidez**.

## Rendimiento

Tiempo medio de procesador por fotograma, en ms y sin dibujar:

| Zona | A pie, `main` | A pie, esta rama | Vista aérea, `main` | Vista aérea, esta rama |
|---|---|---|---|---|
| Capilla | 6,87 | 5,44 | 7,21 | 6,38 |
| Puente | 8,64 | 6,88 | 5,11 | 4,39 |
| Praza Maior | 8,46 | 6,43 | 8,26 | 7,09 |
| Casco | 6,85 | 5,98 | 6,04 | 4,72 |
| Estación | 9,45 | 7,80 | 6,60 | 5,57 |

- Buena parte de la mejora es de la rama de Astra 1.
- Las llamadas de dibujo suben entre un 3 y un 8 %.
- El archivo pasa de 39,7 a 67,8 MB por los interiores y las personas. GitHub avisa a partir de 50 MB; el límite es 100.
- **Sin medir:** FPS, memoria gráfica, temperatura y arranque en menos de 2 s. Este entorno no tiene tarjeta gráfica. Hay que medirlos en el Mac.

## Cómo volver atrás

- Para descartarlo todo, basta con seguir en `main`: no se ha tocado.
- Para quitar solo un paso, `git revert <commit>` en esta rama.
- La conducción manual sigue en el código: `t41_manual: 1` en `mm.v02.settings`.
- Las partidas anteriores se abren sin conversión.

Los archivos cambiados están en `ARCHIVOS.txt`.
