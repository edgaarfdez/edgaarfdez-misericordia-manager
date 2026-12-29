---
name: mm-third-person-camera
description: Cámara en tercera persona con seguimiento, brazo con colisión y transición desde la vista isométrica. Usar para la cámara a pie o de interiores.
metadata:
  category: animaciones
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-third-person-camera

## Objetivo y alcance
Encuadre estable, sin atravesar muros ni marear. 2D y teoría general: camera-systems.
## Cuándo activar
Modo a pie, interiores estrechos, transiciones mapa ↔ calle.
## Procedimiento
1. `PerspectiveCamera` 55–70°, pivote a ~1,5 m, hombro opcional.
2. Seguir con amortiguación exponencial independiente del fps: `1-exp(-k*dt)`.
3. Colisión: acercar de inmediato, alejar despacio (`scripts/spring-arm.mjs`); usar mallas de colisión simplificadas, no la escena entera.
4. `near` bajo solo en interiores para evitar z-fighting en el exterior.
5. Desvanecer el avatar si la distancia < 0,6 m.
6. Opción de reducir movimiento, sensibilidad e inversión de ejes.
## Ejemplo en Misericordia Manager
`world.js` ya crea una cámara `eye` para interiores y conserva la ortográfica para gestión: añadir la tercera persona como tercer modo, guardando y restaurando el estado isométrico.
## Errores habituales
- `lerp` con factor fijo por fotograma.
- Raycast contra todos los objetos cada fotograma.
- Pivote en los pies.
## Validación
`node scripts/spring-arm.mjs` y recorrido por nave, sacristía y callejones sin cortes de geometría.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/spring-arm.mjs` (dependencias: `npm ci` en `.agents/`)
