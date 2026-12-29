---
name: mm-character-rigging
description: Rigging y pesos de piel para personajes (Rigify o esqueleto MM de 40 huesos) sin deformaciones anatómicas. Usar al crear cuerpos, ropa o corregir skinning.
metadata:
  category: animaciones
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-character-rigging

## Objetivo y alcance
Cuerpos deformables, exportables a glTF y compatibles con la biblioteca.
## Cuándo activar
Cuerpo o prenda nueva, codos o caderas que colapsan.
## Procedimiento
1. Reutilizar el esqueleto MM de 40 huesos para NPC; Rigify solo como rig de autor, exportando únicamente huesos de deformación.
2. Máximo 4 influencias por vértice, normalizadas.
3. Bucles de aristas en hombro, codo, cadera y rodilla.
4. Ropa: transferir pesos del cuerpo y ocultar geometría tapada.
5. Pruebas de rango extremo: brazos arriba, sentado, de rodillas.
6. Exportar GLB, reimportar y pasar `scripts/check-skin.mjs`.
## Ejemplo en Misericordia Manager
Verificado el 24-12-2026: `hombre-LOD0.glb` (11.602 vértices con piel) sin pesos incorrectos. La túnica sentada o de rodillas sigue pendiente según la biblioteca.
## Errores habituales
- Exportar huesos de control de Rigify.
- Escala sin aplicar en la armadura.
- Pintar pesos por separado en cada LOD en vez de transferirlos.
## Validación
Script sin errores, lámina de poses extremas y revisión visual de Edgar.

## Dependencias
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://docs.blender.org/api/current/
- https://gltf-transform.dev/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.
- `@gltf-transform/core` 4.5.1: MIT.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/check-skin.mjs` (dependencias: `npm ci` en `.agents/`)
