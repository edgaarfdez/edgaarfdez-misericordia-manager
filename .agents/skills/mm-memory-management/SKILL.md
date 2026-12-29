---
name: mm-memory-management
description: Gestionar memoria JS y GPU, liberar recursos three.js, object pooling y diagnosticar fugas. Usar ante heap alto, cierres en móvil o crecimiento al entrar y salir de interiores.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-memory-management

## Objetivo y alcance
Que la memoria vuelva a su línea base tras descargar zonas e interiores.
## Cuándo activar
Heap creciente, pérdida de contexto WebGL, apertura repetida de la capilla, antes de añadir assets pesados.
## Procedimiento
1. Línea base: `renderer.info.memory` y heap (DevTools → Memory).
2. Ciclo de prueba: entrar y salir 10 veces del interior o cruzar celdas; forzar GC y comparar.
3. Tres instantáneas de heap; en "Comparison" buscar Float32Array, ImageData, canvas y objetos con `dispose` pendiente. Seguir la cadena de retención.
4. Liberar con `scripts/dispose-tree.mjs`: geometrías, materiales, texturas, `InstancedMesh`, esqueletos y render targets; excluir lo compartido (catálogo de materiales).
5. Cerrar `ImageBitmap` (`close()`), terminar workers ociosos, quitar listeners y temporizadores.
6. Datos grandes embebidos: el HTML único mantiene cadenas base64 y además su copia decodificada. Proponer a Astra recursos externos o, como mínimo, soltar la referencia a la cadena tras decodificar.
7. Pooling solo para objetos efímeros frecuentes (vectores temporales, partículas, rutas).
## Ejemplo en Misericordia Manager
`sun.shadow.map?.dispose()` al cambiar de calidad en `world.js` es el patrón correcto. El heap observado (~1,5 GB, ver mm-performance-profiling) obliga a identificar retenedores antes de meter más modelos.
## Errores habituales
- `scene.remove()` sin `dispose()`: la memoria de GPU sigue ocupada.
- Liberar un material compartido y provocar recompilación en bucle.
- Confundir basura aún no recogida con fuga.
## Validación
Tras 10 ciclos, geometrías y texturas vuelven al valor base y el heap no crece de forma monótona.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).
- `chrome-devtools-mcp` 1.17.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://threejs.org/docs/
- https://github.com/ChromeDevTools/chrome-devtools-mcp

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.
- `chrome-devtools-mcp` 1.17.0: BSD-3-Clause.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/dispose-tree.mjs` (dependencias: `npm ci` en `.agents/`)
