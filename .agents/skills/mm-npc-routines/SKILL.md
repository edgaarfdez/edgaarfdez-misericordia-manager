---
name: mm-npc-routines
description: 'Diseño de ciudadanos persistentes, actividades, rutinas sociales, navegación y recuperación de bloqueos. Usar al reparar NPC inmóviles o movimientos incoherentes. Usar cuando: NPC inmóviles, horarios, rutas, peatones. Ciclo: agenda → decisión → ruta → locomoción.'
metadata:
  category: npc
  agents: astra
  version: 2.0.0
  status: actualizada
---


# mm-npc-routines — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Auditar estados, horarios, destino, domicilio, ruta y movimiento del agente. Separar agenda, decisión, ruta y locomoción; conservar identificadores persistentes. Evaluar primero lógica existente, behavior trees, utility AI y Recast; Yuka es una opción de prueba, no una dependencia requerida.
2. Definir transiciones con precondiciones, timeout y motivo explícito. Esperar solo en situaciones justificadas; no dejar idle arbitrario en calle. Replanificar rutas agotadas o bloqueadas con presupuesto y backoff; no teletransportar ni reducir población para esconder errores. A partir de las 22:00, regresar a domicilios salvo excepción justificada; entradas y salidas coherentes y sin bucles.
3. Controlar separación local, colas, puertas, aceras y cruces autorizados. Usar simulaciones sembradas y observación real durante 24 horas virtuales; comprobar persistencia y diversidad de edades, actividades y grupos, sin inventar datos reales de personas.

## Evidencia y aceptación

Trazas de transiciones con motivos y métricas de inactividad, llegadas, cruces y recuperación. Documentar excepciones y fallos; no prometer cero errores si no se ha probado.

## Objetivo y alcance
Diseño de ciudadanos persistentes, actividades, rutinas sociales, navegación y recuperación de bloqueos. Usar al reparar NPC inmóviles o movimientos incoherentes.

## Cuándo activar
NPC inmóviles, horarios, rutas, peatones. Ciclo: agenda → decisión → ruta → locomoción.
## Ampliación técnica
1. La red propia (`rutas32.mjs`: `caminante`, `destinos`) es la base; no sustituir por navmesh sin comparar.
2. Vigilante: si no avanza 0,5 m en 10 s sin motivo, replanificar con backoff y registrar.
3. LOD de simulación: mm-crowd-rendering. Necesidades: mm-life-simulation.
## Ejemplo en Misericordia Manager
KNOWN_BUGS indica que los destinos inalcanzables se sustituyen por paseos: medir cuántos.
## Errores habituales
- Teletransportar; replanificar todos a la vez; esperar sin timeout.

## Dependencias
- `recast-navigation` 0.44.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://github.com/isaac-mason/recast-navigation-js

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `recast-navigation` 0.44.0: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
