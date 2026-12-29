---
name: mm-hlod-occlusion
description: LOD, HLOD, frustum culling y oclusión por celdas para la villa. Usar cuando se dibujan cosas lejanas u ocultas o al preparar niveles de detalle.
metadata:
  category: rendimiento
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-hlod-occlusion

## Objetivo y alcance
No pagar por lo que no se ve. Claude prepara los niveles; Astra los selecciona.
## Cuándo activar
Vista amplia del atlas, cámara a pie, interiores ocultos tras fachadas.
## Procedimiento
1. Agrupar por celda del atlas de 64 sectores con `Box3` propio.
2. LOD0 cerca, LOD1/LOD2 simplificados con meshoptimizer (bloquear bordes entre piezas vecinas).
3. HLOD: una malla fusionada con atlas de textura por celda lejana.
4. Con cámara ortográfica el tamaño en pantalla depende del zoom, no de la distancia: elegir nivel por metros visibles (`v` en `world.js`). Con perspectiva, por distancia e histéresis (`scripts/cell-cull.mjs`).
5. Oclusión: celdas y portales (interior invisible si la cubierta está puesta y la puerta cerrada). Las occlusion queries de WebGL2 exigen consulta asíncrona; no usarlas sin medir.
6. Raycasts contra mallas densas: `three-mesh-bvh`.
## Ejemplo en Misericordia Manager
`groups.detail.visible = !inside && v < 120 && level > 0` ya es un LOD por zoom; generalizarlo por celda. Las túnicas y los cuerpos tienen LOD0/1/2 exportados en sus ramas.
## Errores habituales
- Saltos visibles sin histéresis.
- Simplificar siluetas de espadañas, arcos o imágenes religiosas.
- Esferas envolventes sin recalcular tras mover instancias.
## Validación
Recorrido de cámara grabado sin desapariciones; llamadas y triángulos antes/después por nivel.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).
- `meshoptimizer` 1.3.0 — npm; versión y licencia leídas del registro el 24-12-2026.
- `three-mesh-bvh` 0.10.1 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://threejs.org/docs/
- https://github.com/zeux/meshoptimizer
- https://github.com/gkjohnson/three-mesh-bvh

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.
- `meshoptimizer` 1.3.0: MIT.
- `three-mesh-bvh` 0.10.1: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/cell-cull.mjs` (dependencias: `npm ci` en `.agents/`)
