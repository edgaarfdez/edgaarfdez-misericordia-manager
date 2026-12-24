---
name: mm-simulation-regression
description: 'Pruebas reproducibles de la simulación, regresiones jugables, rendimiento y criterios de aceptación de Misericordia Manager. Usar cuando: Todo cambio de lógica o integración. Cubre las pruebas automáticas de juego: no hay skill duplicada.'
metadata:
  category: calidad
  agents: astra,claude
  version: 2.0.0
  status: actualizada
---


# mm-simulation-regression — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Identificar el commit y versión visibles, conservar una base recuperable, registrar semilla, fecha virtual, dispositivo y escenario. Revisar pruebas existentes; no sustituir una prueba jugable por verificaciones estáticas.
2. Ejecutar pruebas unitarias de lógica, integración de mundo y Playwright en navegador real. Simular 24 horas virtuales con varias semillas, medir NPC sin actividad, cruces indebidos, atascos, colisiones, reinicios, desapariciones injustificadas y entradas a domicilios. Probar inicio en frío, cámara, guardado y cambios de hora; incluir puente, San Francisco y Plaza Mayor.
3. Registrar capturas y telemetría reproducibles, tiempo de fotograma p50/p95 y errores de consola; comparar con la base. Clasificar incidencias con ubicación, pasos, gravedad y evidencia. Una prueba fallida no se elimina ni se considera aprobada.

## Evidencia y aceptación

Informe con versión, commit, comandos, resultados reales, pruebas no realizadas e incidencias abiertas. No afirmar que una compilación equivale a jugabilidad verificada.

## Objetivo y alcance
Pruebas reproducibles de la simulación, regresiones jugables, rendimiento y criterios de aceptación de Misericordia Manager.

## Cuándo activar
Todo cambio de lógica o integración. Cubre las pruebas automáticas de juego: no hay skill duplicada.
## Ampliación técnica
1. `npm test` (lista en `package.json`) es la batería base.
2. Semilla y reloj inyectados; aserciones sobre estado, no sobre píxeles.
3. Bot con entradas reales en Playwright: nueva partida, guardar, recargar, continuar.
4. Informar de lo no ejecutado.
## Ejemplo en Misericordia Manager
`audit/guardado3611.test.mjs` y `test.mjs` como modelos.
## Errores habituales
- Probar solo el camino feliz; declarar aprobadas pruebas saltadas.

## Dependencias
- `playwright` 1.66.1 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://playwright.dev/docs/intro

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `playwright` 1.66.1: Apache-2.0.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
