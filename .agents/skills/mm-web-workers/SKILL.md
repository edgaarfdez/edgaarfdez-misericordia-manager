---
name: mm-web-workers
description: Sacar a Web Workers la decodificación, generación de texturas y geometría y cálculos pesados sin bloquear el hilo principal. Usar ante microparones de carga.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-web-workers

## Objetivo y alcance
Paralelismo de tareas. La arquitectura de la simulación (ECS) está en mm-worker-ecs-simulation.
## Cuándo activar
Tareas largas (>50 ms) en el panel Performance.
## Procedimiento
1. Identificar la tarea larga y comprobar que no necesita DOM ni el renderer.
2. Mensajes con datos planos y `ArrayBuffer` transferidos; nunca objetos three.js.
3. Protocolo `{id, tipo, carga}` con respuesta de error y cancelación.
4. Grupo de `min(4, hardwareConcurrency-1)` workers; terminar los ociosos.
5. Mantener ruta de respaldo en el hilo principal: el juego abre por `file://` y el worker se crea desde un Blob.
6. `SharedArrayBuffer` exige aislamiento de origen (COOP/COEP): no disponible en HTML local; no diseñar sobre él.
## Ejemplo en Misericordia Manager
`textura3612.js` genera texturas en un worker y devuelve `ImageData` transferidos; `build.mjs` lo empaqueta como cadena. Reutilizar ese patrón para descompresión (`fflate`) y simplificación.
## Errores habituales
- Copiar en vez de transferir buffers grandes.
- Seguir usando un buffer ya transferido (queda con longitud 0).
- Un worker por tarea.
## Validación
`node scripts/transfer-check.mjs`; en el juego, desaparece la tarea larga y el resultado es idéntico.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/transfer-check.mjs` (dependencias: `npm ci` en `.agents/`)
