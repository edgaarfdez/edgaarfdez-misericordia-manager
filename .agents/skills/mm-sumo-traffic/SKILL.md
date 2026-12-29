---
name: mm-sumo-traffic
description: 'Eclipse SUMO para validar flujos, cruces, colas y circulación de Viveiro fuera del videojuego. Usar cuando: Validar flujos fuera del juego.'
metadata:
  category: trafico
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Eclipse SUMO — Misericordia Manager

Fuente de referencia: https://github.com/eclipse-sumo/sumo (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Define una red a partir de vías y señalización contrastadas; marca datos desconocidos y evita presentar supuestos como observaciones.
2. Modela demanda y reglas de prioridad, pasos de peatones y semáforos; ejecuta escenarios con semilla y configuración registradas.
3. Compara tiempos, colas, bloqueos y recuperación; traduce hallazgos a reglas del juego sin integrar SUMO automáticamente.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Escenario reproducible, métricas de tráfico y correcciones propuestas con fuentes.

## Objetivo y alcance
Eclipse SUMO para validar flujos, cruces, colas y circulación de Viveiro fuera del videojuego.

## Cuándo activar
Validar flujos fuera del juego.
## Ampliación técnica
`netconvert --osm-files` sobre extracto OSM (ODbL); los flujos sin aforo son supuestos.
## Errores habituales
- Presentar simulación como datos reales.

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
