---
name: mm-life-simulation
description: Necesidades, hogares, familias, empleo, ocio y economía del tiempo de ciudadanos autónomos. Usar al diseñar la vida cotidiana (más allá de horarios y rutas).
metadata:
  category: vida
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-life-simulation

## Objetivo y alcance
El porqué de las acciones. Horarios y navegación: mm-npc-routines; decisión: ai-behavior-trees-utility-ai.
## Cuándo activar
Necesidades, relaciones familiares, trabajo, compras, progresión del personaje.
## Procedimiento
1. Partir de `necesidades3611.mjs`, `relaciones3611.mjs`, `propiedades3611.mjs` y `vida3611.js`; no crear un sistema paralelo.
2. Necesidades 0–100 integradas por tiempo de juego (`scripts/needs.mjs`), iguales al saltar horas.
3. Actividades como datos: duración, aportes, requisitos, lugar.
4. Hogar y familia por identificadores estables; obligaciones (trabajo, colegio) antes que ocio.
5. Semilla por ciudadano; comercio con horarios de `abierto()`.
6. Personas y biografías ficticias, sin datos reales de vecinos.
## Ejemplo en Misericordia Manager
La tabla `tareas` de `vida3611.js` ya define compra, culto, deporte o dormir con sus aportes: ampliar esa tabla.
## Errores habituales
- Todos comen a la misma hora.
- Necesidades que se vacían al avanzar el reloj de golpe.
- Guardar estado derivado que puede recalcularse.
## Validación
48 h simuladas: nadie con necesidad a 0 de forma sostenida, resultados reproducibles con la misma semilla.

## Dependencias
- Ninguna externa.

## Fuentes oficiales
- Código y decisiones del propio repositorio.

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/needs.mjs` (dependencias: `npm ci` en `.agents/`)
