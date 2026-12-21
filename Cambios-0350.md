# Cambios · Viveiro Inteligente

La rama de trabajo es `astra/0350-viveiro-inteligente`. Parte de `88b40439e418415c99b2ea02ccc10cc380e86766`. La actualización pertenece únicamente a Misericordia Manager.

## Simulación y juego

- `vecinos35.mjs` organiza identidades, grupos, edades, ocupaciones, vínculos, horarios, destinos, esperas, visitas y reservas. Usa el grafo existente y un índice espacial de proximidad. La cámara no resetea los planes.
- `trafico35.mjs` y `carriles35.json` mantienen los recorridos, el control de precedencia, los límites por clima y curva, el estacionamiento P2, los servicios y la reserva de paso. El generador en `audit/carriles35.mjs` comprueba la rasante y los apoyos laterales.
- `paseo32.js` integra pasos fijos de 50 ms, procesiones, tráfico, jugador, guardado y diagnóstico. `observatorio35.js` permite seleccionar y seguir personas y vehículos. `start.js` migra las densidades anteriores y guarda al ocultar la página. Los datos se mantienen en el almacenamiento local del navegador.
- `opciones35.js` separa población, tráfico, alcance visual, resolución, vegetación, reflejos y sombras. `escena35.js`, `figuras35.js` y `mobiliario35.js` agrupan instancias y cambian el detalle por distancia. `sound.js` añade la sirena.

## Patrimonio y territorio

- Se integraron los tres modelos optimizados de la línea de interior de Claude, revisión `05d3bcf869c9105c5f63aa4dbc900f1944baa72b`. La prueba de patrimonio comprueba los identificadores Git de cada recurso. El HTML los contiene y solo decodifica las piezas cuando se solicitan. Se conserva la representación ligera de respaldo.
- `interior33.js` adapta el pavimento de la nave a la planta urbana. Se conserva el presbiterio elevado. Las funciones de cubierta dejan fuera los claustros. Se mantienen los accesos del resto de templos habilitados.
- `siete.js` omite bordillos interiores en el encuentro de Galcerán y Ramón Canosa. `fachadas35.js`, `ambiente31.js`, `urban.js` y `materials.js` introducen turnos de iluminación, persianas, charcos, cubiertas, variación estacional y materiales. La vista amplia del nivel bajo simplifica el sombreado.
- Las fuentes son las capas urbanas y de altimetría del repositorio, los recursos de la capilla y los materiales procedimentales propios. Se conservan las atribuciones del proyecto y la documentación de fidelidad del módulo. No se descargaron modelos de terceros para sustituir las imágenes ni se modificaron las fotos originales. Los horarios de la simulación no son datos oficiales.

## Reproducción y recuperación

Con Node 24, ejecutar `npm ci`, `npm test`, `node audit/carriles35.mjs`, `node audit/jornada35.mjs` y `npm run build`. El resultado es `Misericordia.html`. La comparación en Chrome requiere el HTML anterior en `base340/Misericordia.html`, Python, Playwright, Pillow y Chrome. El flujo de GitHub prepara ambos archivos y compara dos compilaciones limpias. Los resultados anexos al ZIP están separados del código fuente.

La versión anterior sigue disponible por su commit. Al ensayar archivos locales, conservar una copia de la partida. Los navegadores pueden aislar el almacenamiento por ruta del HTML. La prueba de migración carga expresamente la partida anterior en el nuevo contexto.
