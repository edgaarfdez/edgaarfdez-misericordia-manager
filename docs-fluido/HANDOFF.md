# Traspaso a Astra · Viveiro Fluido

Rama `claude/viveiro-fluido`. Parte de `claude/graficos-integrado` (125b6ec) con `claude/assets/misericordia-real` (1f5e2c2) unida sin conflictos. **No fusionada con `main` ni con ramas de Astra.** Orden de lectura: `PERFORMANCE_REPORT.md`, `OPTIMIZACIONES.md` y este documento.

## Piezas nuevas (`fluido/`)

| Archivo | Papel |
|---|---|
| `sectores.js` | `sectorizar()` y `sectorizarPorPasos()`. Reparte una malla por cajas, fija su índice y dibuja solo lo visible |
| `compactar.js` | Une vértices y pasa normales y colores a 16 bits |
| `orden.js` | `renderOrder` de suelo, ría y cielo |
| `desplazar.js` | Vía rápida para cuerpos rígidos |
| `medidor.js`, `panel.js`, `prueba.js` | Medición, panel F3 y prueba guiada |
| `automatico.mjs` | Perfil automático con histéresis |
| `escenarios.mjs` | Vistas de referencia |

## Archivos vuestros que toco

`world.js`, `start.js`, `urban.js`, `viarioP0.js`, `paseo32.js`, `escena35.js`, `rutas32.mjs` (un contador), `tablero34.js`, `espejo3610.js`, `opciones38.js`, `style.css`, `mise41/colision.js` y `grafico/`. No cambian las reglas de IA, tráfico, economía ni guardado.

**Un cambio de comportamiento:** si la simulación agota 12 ms en un fotograma (40 ms tras un parón), el reloj del juego se retrasa en vez de acumular pasos.

## Reglas al programar encima

1. `mesh.userData.sectores` es ahora una lista `[{bounds,inicio,cuenta}]` sobre `geometry.index`, no un mapa con `idx`.
2. Tras `sectorizar`, `normal`, `color` y `acabado35` son atributos entrelazados. Usad `getX()`, no `.array`.
3. `scene.matrixWorldAutoUpdate` está desactivado. Si movéis algo después de `scene.updateMatrixWorld()`, actualizad su matriz.
4. `instalarTramos` sustituye `gl.drawElements`. Está ligado a three 0.180: repetid `npm test` y la comparación de imagen al actualizar three.
5. Un sistema nuevo debe llamar a `M.marca('nombre')` y añadirse a `SISTEMAS` para verse en el panel.

## Unión con Viveiro Humano

Simulada con `claude/assets/viveiro-humano`: el código se une sin conflictos; solo choca `Misericordia.html`, que se resuelve recompilando. No se ha probado el resultado.
