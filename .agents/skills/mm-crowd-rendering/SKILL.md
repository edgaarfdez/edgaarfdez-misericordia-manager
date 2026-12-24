---
name: mm-crowd-rendering
description: 'Multitudes: LOD de simulación y de animación, instanciado de personajes con esqueleto e impostores. Usar con muchos ciudadanos o en procesiones.'
metadata:
  category: npc
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-crowd-rendering

## Objetivo y alcance
Muchos habitantes sin pagar el coste completo de cada uno.
## Cuándo activar
Plaza llena, cortejo, público en la carrera.
## Procedimiento
1. Separar simulación (CPU) de dibujo (GPU).
2. Simulación por distancia al foco: cada tick, 4, 15 o 60 con el tiempo acumulado (`scripts/tiers.mjs`).
3. Primer plano: `Individuo` (LOD0/1, mixer, IK). Media: LOD2 sin IK y mixer a 15 Hz. Masa: clase de multitud de `mm-animacion.js` (rama `claude/assets/animaciones-humanas`, pendiente de aprobación y no integrada en el juego), una llamada de dibujo.
4. `SkeletonUtils.clone` para copiar personajes con piel.
5. Escalonar actualizaciones por id para no crear picos.
6. Nunca reducir población para ocultar fallos.
## Ejemplo en Misericordia Manager
Con 600 NPC lineales, el script actualiza ~9 % por tick sin perder tiempo simulado.
## Errores habituales
- Un `AnimationMixer` por figura lejana.
- Pasar dt de un tick a un NPC que no se actualizó en 60.
- Todos sincronizados en la misma fase.
## Validación
Frame time con 100/300/600 ciudadanos en el dispositivo objetivo y sin saltos al cambiar de nivel.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).
- `meshoptimizer` 1.3.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://threejs.org/docs/
- https://github.com/zeux/meshoptimizer

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.
- `meshoptimizer` 1.3.0: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/tiers.mjs` (dependencias: `npm ci` en `.agents/`)
