---
name: mm-ragdoll-physics
description: Ragdoll y respuesta física corporal con Rapier o Jolt. Usar solo para caídas o empujones, nunca para imágenes ni portadores en procesión.
metadata:
  category: fisicas
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-ragdoll-physics

## Objetivo y alcance
Reacciones puntuales y estables.
## Cuándo activar
Caídas accidentales aprobadas en el diseño.
## Procedimiento
1. 11–15 cápsulas con densidad ~985 kg/m³ y articulaciones con límites anatómicos.
2. Desactivar contactos entre huesos unidos; CCD y amortiguación.
3. Transición: copiar pose y velocidad animadas a los cuerpos; vuelta mezclando a `levantarse`.
4. Máximo 2–3 ragdolls activos; dormir y congelar.
5. Excluir imágenes religiosas, tronos y sus portadores.
## Ejemplo en Misericordia Manager
`scripts/chain-test.mjs`: cadena de 5 segmentos cae y queda en reposo sobre el suelo.
## Errores habituales
- Cápsulas solapadas que explotan.
- Masas muy desiguales entre huesos.
- Dos motores de física a la vez.
## Validación
10 caídas sin valores no finitos ni extremidades atravesando el suelo.

## Dependencias
- `@dimforge/rapier3d-compat` 0.21.0 — npm; versión y licencia leídas del registro el 24-12-2026.
- `jolt-physics` 1.1.2 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://rapier.rs/docs/
- https://github.com/jrouwe/JoltPhysics.js

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@dimforge/rapier3d-compat` 0.21.0: Apache-2.0.
- `jolt-physics` 1.1.2: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/chain-test.mjs` (dependencias: `npm ci` en `.agents/`)
