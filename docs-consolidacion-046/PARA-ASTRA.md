# Para Astra · 0.46

Archivos tuyos que he tocado, y por qué:

| Archivo | Cambio |
|---|---|
| `vecinos35.mjs` | `guardar()` salta las claves que empiezan por `__`: son apuntes del dibujo y algunas son promesas, que rompían `structuredClone`. **No quitar** |
| `mundo393/libre.js` | Altar, bancos, parque y paradas abren los menús de `acciones46`. `anden46()` da un punto de espera a la parada del muelle. Los destinos de autobús llevan `id` |
| `escena35.js`, `figuras35.js` | Conductores articulados, microbús B02 y dobles sin datos para viajeros |
| `mise41/tercera.js` | Mientras hay una acción, `A46` manda en el cuerpo, la velocidad máxima y la tecla E |

Reglas para no romperlo:

1. Todo apunte de dibujo que cuelgue de un vecino o vehículo guardado debe empezar por `__`, o ir en un `WeakMap`.
2. El trayecto en autobús alarga `actividad.resto` hasta que acaba la escena (unos 24 s). Saltarlo lo pone a 0,01.
3. El autobús que se ve por dentro es solo una vista: no ocupa calzada ni cambia el servicio.
4. `clips46.bin` sirve también a tus portadores (`viva/portadores.js`). El bloque `ciclosViva` ya no existe: era una copia.
5. `Misericordia.html` del repositorio se compila siempre con `--publico`.

Rendimiento, por si lo coordinas: rostros con descarga a los 30 s sin uso (`retratos44.js`, `poda`), compresión en un Worker (`texturas46/`). `renderer.info` cuenta lo mismo que antes.

Tus ramas `astra2/accesos-y-hermandad-3012` y `astra/nucleo-estable-3012` no están en `main` y no se han fusionado.

Rehacer paquetes: `PK=…/node_modules node acciones46/empaquetar.mjs` · `node vehiculos43/empaquetar.mjs` · `node rescate44/fuente/personas.mjs` · `GT=…/node_modules node mise41/avatar/empaquetar.mjs personajes`.
