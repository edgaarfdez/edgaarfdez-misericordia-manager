---
name: mm-performance-profiling
description: Medir FPS, frame time, p95/p99, tiempos de carga, draw calls y memoria de Misericordia Manager. Usar antes y después de cualquier optimización o ante tirones.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-performance-profiling

## Objetivo y alcance
Obtener cifras comparables antes de tocar nada. No optimiza: diagnostica y decide qué skill activar.
## Cuándo activar
Quejas de lentitud o tirones, apertura lenta de la capilla, antes de integrar assets y antes de aceptar cualquier cambio de rendimiento.
## Procedimiento
1. Fijar escenario: compilación (`npm run build` en una copia), cámara, hora de juego, nivel de calidad, resolución y dispositivo. Sin escenario fijo las cifras no se comparan.
2. Contadores del motor: abrir `Misericordia.html#perfil37` y leer `window.perfil37()` (`renderer.info`: calls, triangles, geometries, textures). `world.js` ya muestra además dtMs, tiles y nivel en su panel de diagnóstico.
3. Carga: cronometrar hasta el primer fotograma con draw calls > 0 (`scripts/medir-juego.mjs`). Separar lectura, decodificación, subida a GPU (`renderer.compileAsync`) y primer render.
4. Frame time en hardware real: guardar ≥600 muestras de dt y pasar `scripts/frame-stats.mjs`. Informar p50, p95, p99, máximo y nº de fotogramas > 33 ms; la media sola oculta los tirones.
5. CPU o GPU: reducir `setPixelRatio` a la mitad. Si el frame time cae mucho, limita la GPU (píxeles); si no, CPU (JS, draw calls, físicas). Confirmar con el panel Performance de Chrome DevTools.
6. GPU en detalle: capturar un fotograma con Spector.js y revisar cambios de programa, texturas y pases de sombra.
## Ejemplo en Misericordia Manager
Medición del 24-12-2026 sobre la 0.38.0-alpha.1 en Chromium con SwiftShader, vista de menú: 19 draw calls, 165.693 triángulos, 61 geometrías, 20 texturas y ~1.555 MB de heap JS. Las llamadas y triángulos son fiables; el tiempo de carga (21,7 s) y los FPS de ese entorno no representan un equipo real. La memoria es el primer candidato a revisar (mm-memory-management).
## Errores habituales
- Medir con la pestaña oculta o con DevTools grabando y dar la cifra como real.
- El bucle del juego solo dibuja si hay cambios (`dirty`): un contador de FPS en reposo no significa nada; hay que provocar movimiento de cámara.
- Comparar capturas con distinto `devicePixelRatio`.
## Validación
Tabla antes/después con mismo escenario, dispositivo anotado, p95 y p99, y captura visual equivalente. Objetivo del proyecto: 60 FPS en PC y 30 en móvil; solo se declara cumplido si se midió en esos dispositivos.

## Dependencias
- `playwright` 1.66.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- `chrome-devtools-mcp` 1.17.0 — npm; versión y licencia leídas del registro el 24-12-2026.
- `spectorjs` 0.9.33 — npm; versión y licencia leídas del registro el 24-12-2026.
- `stats-gl` 4.2.3 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://playwright.dev/docs/intro
- https://github.com/ChromeDevTools/chrome-devtools-mcp
- https://github.com/BabylonJS/Spector.js
- https://github.com/RenaudRohlinger/stats-gl

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `playwright` 1.66.1: Apache-2.0.
- `chrome-devtools-mcp` 1.17.0: BSD-3-Clause.
- `spectorjs` 0.9.33: MIT.
- `stats-gl` 4.2.3: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/frame-stats.mjs` (dependencias: `npm ci` en `.agents/`)
- `scripts/medir-juego.mjs` (dependencias: `npm ci` en `.agents/`)
