---
name: mm-procession-simulation
description: 'Diseño y validación de la simulación procesional, preparación, cortejos, tronos, portadores e incidencias. Usar cuando: Cortejo, tronos, portadores, itinerario.'
metadata:
  category: vida
  agents: astra,claude
  version: 2.0.0
  status: actualizada
---


# mm-procession-simulation — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Recuperar decisiones aprobadas y fuentes oficiales sobre itinerario, orden, patrimonio y horarios. No extrapolar un año a otro ni inventar datos. Separar datos configurables de reglas de simulación.
2. Modelar convocatoria, vestición, preparación, desplazamiento, salida, paradas, maniobras, incidencias y regreso. Representar cortejo y tronos como estados y componentes con restricciones verificables; conservar orden y seguridad, lógica de fatiga y relevos según decisiones aprobadas.
3. Probar trayectos, giros, pendientes y anchos disponibles; medir bloqueos y coherencia de multitudes. No afirmar fidelidad de dimensiones, imágenes o recorridos sin contraste documental.

## Evidencia y aceptación

Escenario repetible, itinerario versionado, pruebas de estados y maniobras, evidencia visual y decisiones pendientes identificadas.

## Objetivo y alcance
Diseño y validación de la simulación procesional, preparación, cortejos, tronos, portadores e incidencias.

## Cuándo activar
Cortejo, tronos, portadores, itinerario.
## Ampliación técnica
1. El trono se mueve como cuerpo único; portadores en anclajes según la disposición real descrita por Edgar.
2. Cortejo sobre una spline con separación y paradas; giros con comprobación de anchura.
3. Multitud: mm-crowd-rendering. Manos: mm-character-ik.
## Ejemplo en Misericordia Manager
`ciudad34.mjs` exporta `procesion`; extender datos, no duplicar.
## Errores habituales
- Portadores con física independiente; "hermanos" en textos: en esta Cofradía se dice "cofrades".

## Dependencias
- Ninguna externa.

## Fuentes oficiales
- Código y decisiones del propio repositorio.

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
