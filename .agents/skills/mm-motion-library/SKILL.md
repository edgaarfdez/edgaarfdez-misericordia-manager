---
name: mm-motion-library
description: 'Catálogo de animaciones humanas: nombres, familias, bucles, transiciones, raíz y eventos. Usar al añadir, auditar o integrar clips.'
metadata:
  category: animaciones
  agents: claude,astra
  version: 2.0.0
  status: nueva
---

# mm-motion-library

## Objetivo y alcance
Ampliar el catálogo sin tocar el controlador.
## Cuándo activar
Nuevo clip, hueco de cobertura (bicicleta, flores, montar el trono), integración en NPC.
## Procedimiento
1. Consultar `animaciones/catalogo.json` antes de crear (rama `claude/assets/animaciones-humanas`, pendiente de aprobación y no integrada en el juego): ya cubre desplazamiento, vida, social y religiosa.
2. Cada ficha: nombre estable en snake_case, familia, duración, ciclo, raíz, velocidad, zancada, pisadas y enlaces.
3. Separar la pista `Root` para que el juego aplique el desplazamiento (lo hace `juego/mm-animacion.js`).
4. Fundidos 0,2–0,4 s; sincronizar marchas por el apoyo del pie izquierdo.
5. Auditar con `scripts/check-clips.mjs`: costura de bucle y tiempos.
6. Carga por familia y talla, no todo a la vez.
## Ejemplo en Misericordia Manager
Comprobado el 24-12-2026: `hombre/desplazamiento.glb` tiene 29 clips y los ciclos de marcha cierran con < 1° de diferencia. En clips de un solo disparo una costura alta es normal.
## Errores habituales
- Renombrar clips y romper partidas o tablas de estado.
- Duplicar clips por talla en vez de reutilizar el nombre.
- Dar por integrado lo que solo está entregado: los vecinos actuales del juego aún no usan este esqueleto según los documentos del proyecto.
## Validación
Validador glTF sin errores, auditoría de costuras y prueba en la demo de la biblioteca.

## Dependencias
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://gltf-transform.dev/
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@gltf-transform/core` 4.5.1: MIT.
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/check-clips.mjs` (dependencias: `npm ci` en `.agents/`)
