---
name: mm-character-ik
description: Cinemática inversa para pies en terreno, manos en objetos y mirada. Usar en pendientes, escaleras, picaportes, cirios, trono o saludos.
metadata:
  category: animaciones
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-character-ik

## Objetivo y alcance
Corrección sobre la animación, no sustitución.
## Cuándo activar
Pies flotando, manos que no tocan el objeto, cabezas que no miran.
## Procedimiento
1. Aplicar tras `mixer.update` y antes del render.
2. Piernas y brazos: solución analítica de dos huesos con polo (`scripts/two-bone.mjs`); cadenas largas: `CCDIKSolver`.
3. Pies: raycast solo en fase de apoyo (usar `pisadas_s`), bajar la pelvis lo que pida el pie más bajo y orientar al normal.
4. Límites por articulación y peso 0–1 con rampa.
5. Mirada repartida entre cuello y cabeza, máximo ~70°.
6. Solo personajes cercanos.
## Ejemplo en Misericordia Manager
Varales del trono: las manos y el hombro del portador se fijan a anclajes del trono; la altura común la dicta el trono, no cada portador.
## Errores habituales
- Rodilla invertida por falta de polo.
- Estirar la extremidad más allá de su longitud.
- IK en cientos de NPC.
## Validación
`node scripts/two-bone.mjs`; en escalera, pie a menos de 2 cm del peldaño sin temblor.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/two-bone.mjs` (dependencias: `npm ci` en `.agents/`)
