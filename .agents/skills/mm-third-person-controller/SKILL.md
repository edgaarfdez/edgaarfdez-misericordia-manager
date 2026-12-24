---
name: mm-third-person-controller
description: Controlador de personaje en tercera persona con colisiones, pendientes, escaleras y estados de locomoción. Usar al crear o corregir el movimiento del jugador a pie.
metadata:
  category: animaciones
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-third-person-controller

## Objetivo y alcance
Capa de movimiento separada de la animación y de la cámara. El modo está desactivado hoy (`PRIMERA_PERSONA=false`, cámara ortográfica): prototipar aparte y activar solo con decisión de Edgar.
## Cuándo activar
Beta de mundo libre, movimiento a pie, escaleras de la capilla y San Francisco.
## Procedimiento
1. Cápsula cinemática (radio 0,3; altura 1,75) con `KinematicCharacterController` de Rapier o la red propia del juego; no ambos.
2. Activar autostep ≤0,25 m, snap al suelo y pendiente máxima 45°. Paso fijo 60 Hz con interpolación.
3. Entrada → intención (dirección relativa a cámara) → velocidad con aceleración y frenada → desplazamiento real tras colisión.
4. Estados: reposo, andar, correr, esprintar, girar, saltar, aterrizar, interactuar. La animación lee la velocidad REAL, no la pedida.
5. Puertas, asientos y objetos por anclajes: el controlador cede a la interacción y la recupera.
6. Añadir clips sin tocar el controlador: tabla estado → nombre de clip.
## Ejemplo en Misericordia Manager
`scripts/kcc-test.mjs` sube un escalón de 0,18 m y se detiene ante un muro. Las colisiones por segmentos de `smFree()` y la red de `rutas32.mjs` son la referencia de dónde se puede andar.
## Errores habituales
- Mover con dt variable y atravesar muros.
- Gravedad acumulada estando en el suelo.
- Que el clip de correr se reproduzca empujando una pared.
## Validación
Pruebas de escalón, rampa, puerta estrecha, borde de muelle y 10 min sin atascos.

## Dependencias
- `@dimforge/rapier3d-compat` 0.21.0 — npm; versión y licencia leídas del registro el 24-12-2026.
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://rapier.rs/docs/
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@dimforge/rapier3d-compat` 0.21.0: Apache-2.0.
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/kcc-test.mjs` (dependencias: `npm ci` en `.agents/`)
