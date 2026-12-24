---
name: mm-traffic-integration
description: 'Circulación urbana realista, integración de peatones y vehículos, prioridades de paso, aparcamiento y prevención de atascos. Usar cuando: Vehículos, pasos, aparcamiento, atropellos o atascos.'
metadata:
  category: trafico
  agents: astra
  version: 2.0.0
  status: actualizada
---


# mm-traffic-integration — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Auditar red vial, carriles, sentido, intersecciones, geometría de aceras y pasos. Distinguir referencias verificadas y supuestos; no inventar semáforos ni señalización real. Separar navegación peatonal y de vehículos.
2. Modelar seguimiento de carril y distancia segura, prioridades, cesión, cruces, semáforos y reservas de intersección. Evitar bloqueo de cruces y paradas aleatorias. Aparcamiento con ocupación, maniobra, llegada/salida coherente y transiciones de ocupantes. Evaluar SUMO fuera del juego cuando resulte útil.
3. Medir colas, tiempo detenido y recuperación en diferentes demandas y horas; observar puente, casco, rotondas y accesos. Mantener población y tráfico: no eliminar agentes ni falsear continuidad para arreglar atascos.

## Evidencia y aceptación

Escenarios reproducibles, evidencias visuales, métricas comparadas y conflictos pendientes.

## Objetivo y alcance
Circulación urbana realista, integración de peatones y vehículos, prioridades de paso, aparcamiento y prevención de atascos.

## Cuándo activar
Vehículos, pasos, aparcamiento, atropellos o atascos.
## Ampliación técnica
1. Base: `trafico35.mjs` y `cruce3611.mjs`.
2. Seguimiento tipo IDM (distancia segura), prioridad peatonal y reservas de cruce para evitar bloqueos circulares.
3. Geometría: la rama `claude/assets/infraestructura-viaria` aporta pasos, plazas y líneas con certeza A/B/C.
## Ejemplo en Misericordia Manager
El autobús del juego (5,8 m) y el piloto gráfico (10,5 m) no coinciden: decidir gálibo antes de ajustar giros.
## Errores habituales
- Frenada instantánea; coches sobre acera; usar datos de flujo inventados como reales.

## Dependencias
- Eclipse SUMO — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/eclipse-sumo/sumo

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- Eclipse SUMO: EPL-2.0.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
