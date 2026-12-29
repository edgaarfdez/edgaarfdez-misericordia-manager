---
name: mm-rapier-physics
description: 'Prueba Rapier para física en el juego web o nativo: colisiones y personaje; no usar como sustituto de navmesh. Usar cuando: Colisiones y personaje en web.'
metadata:
  category: fisicas
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Rapier — Misericordia Manager

Fuente de referencia: https://github.com/dimforge/rapier (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Identifica bindings oficiales compatibles con el stack real y selecciona versión fijada; evita añadir dos físicas activas.
2. Construye prueba aislada con cápsula, escaleras, aceras, muros y vehículos; define colliders, filtros, timestep y manejo de contactos.
3. Comprueba penetraciones, paso por puertas, pendientes y rendimiento; compara resultados con física previa o Jolt.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Prueba automatizada y jugable con métricas; adopción solo si mejora objetivos.

## Objetivo y alcance
Prueba Rapier para física en el juego web o nativo: colisiones y personaje; no usar como sustituto de navmesh.

## Cuándo activar
Colisiones y personaje en web.
## Ampliación técnica
`@dimforge/rapier3d-compat` embebe el WASM (útil para `file://`); `await RAPIER.init()`; llamar `free()` al destruir mundos. Ejemplo ejecutable en mm-third-person-controller.
## Errores habituales
- Trimesh para cuerpos dinámicos; no paso fijo.

## Dependencias
- `@dimforge/rapier3d-compat` 0.21.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://rapier.rs/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@dimforge/rapier3d-compat` 0.21.0: Apache-2.0.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
