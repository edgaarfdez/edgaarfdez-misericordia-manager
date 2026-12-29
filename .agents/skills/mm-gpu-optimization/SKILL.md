---
name: mm-gpu-optimization
description: Reducir draw calls, triángulos, overdraw y coste de sombras, luces y reflejos en three.js. Usar cuando el límite medido es la GPU o el envío de llamadas.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-gpu-optimization

## Objetivo y alcance
Bajar coste de dibujo sin degradar el patrimonio. Streaming y LOD territorial: mm-asset-streaming y mm-hlod-occlusion.
## Cuándo activar
Perfil con GPU o llamadas como cuello de botella.
## Procedimiento
1. Misma geometría y material repetidos (farolas, cirios, bancos): `InstancedMesh`; actualizar solo rangos cambiados y llamar a `computeBoundingSphere()` tras mover instancias, o el culling las oculta mal.
2. Geometrías distintas con un material (balcones, carpinterías): `BatchedMesh`, con visibilidad por instancia.
3. Estáticos pequeños: fusionar por celda con `mergeGeometries`, no toda la ciudad en una malla (anula el culling).
4. Sombras: mantener `shadowMap.autoUpdate=false` (ya está en `world.js`) y pedir `needsUpdate` solo al cambiar sol, cubiertas o celdas. Ajustar la cámara de sombra al área visible.
5. Luces: cada luz dinámica encarece todos los materiales iluminados; para velas usar emisivo y lightmap (mm-lighting-baking) y como mucho unas pocas luces reales cercanas.
6. Transparencias: preferir `alphaTest` a `transparent` en vegetación y rejas.
7. Reflejo de la ría (`espejo3610.js`): renderizar a menor resolución o a fotogramas alternos antes que quitarlo.
8. Medir tras cada cambio aislado.
## Ejemplo en Misericordia Manager
`scripts/instancing-bench.mjs` compara 500 cubos sueltos (500 llamadas) con un `InstancedMesh` (1 llamada), mismos 6.000 triángulos. El proyecto ya instancia vegetación (`jardin.js`), pasos (`luz37.js`) y escena (`escena35.js`): extender ese patrón, no sustituirlo.
## Errores habituales
- Instanciar objetos dispersos por todo el mapa en un único InstancedMesh: nunca se descarta.
- Activar `needsUpdate` de sombras cada fotograma.
- Optimizar triángulos cuando el problema es el relleno de píxeles.
## Validación
Draw calls y frame time antes/después, y regresión visual (mm-visual-regression) sin diferencias no explicadas.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).
- `spectorjs` 0.9.33 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://threejs.org/docs/
- https://github.com/BabylonJS/Spector.js

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.
- `spectorjs` 0.9.33: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/instancing-bench.mjs` (dependencias: `npm ci` en `.agents/`)
