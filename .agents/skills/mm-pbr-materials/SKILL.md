---
name: mm-pbr-materials
description: Materiales PBR metallic-roughness para granito, madera, metales, dorados, policromía y pavimentos, con licencias y compresión KTX2. Usar al crear o auditar materiales.
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-pbr-materials

## Objetivo y alcance
Materiales físicamente coherentes que sobreviven a la exportación glTF. API de luces en three.js: threejs-materials-lighting.
## Cuándo activar
Textura o material nuevo, colores planos, aspecto plástico.
## Procedimiento
1. Fuentes: foto propia o CC0 (Poly Haven, ambientCG); registrar URL, autor y licencia.
2. Metalicidad 0 o 1 (mezclas solo por textura). Albedo sin sombras horneadas.
3. ORM empaquetado; normales OpenGL (+Y). Color en sRGB, datos en lineal.
4. Escala real del patrón (sillar, veta).
5. Versiones 4K maestro y 1K/2K de ejecución; UASTC para normales, ETC1S para color lejano.
6. Auditar con `scripts/lint-materials.mjs`.
## Ejemplo en Misericordia Manager
La túnica auditada usa color por vértice sin texturas: es válido y el script no lo marca como albedo blanco.
## Errores habituales
- Oro con metalicidad 0,5.
- Normal map en sRGB.
- Confiar en nodos de Blender que glTF no exporta.
## Validación
Validador Khronos sin errores, script sin avisos injustificados y comparación bajo dos luces.

## Dependencias
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.
- `gltf-validator` 2.0.0-dev.3.10 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://gltf-transform.dev/
- https://docs.blender.org/api/current/
- https://github.com/KhronosGroup/glTF-Validator
- Poly Haven (CC0): https://polyhaven.com/license
- ambientCG (CC0 1.0): https://docs.ambientcg.com/license/
- MaterialX (Apache-2.0): https://github.com/AcademySoftwareFoundation/MaterialX — opcional, no necesario para glTF.
- glTF 2.0: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@gltf-transform/core` 4.5.1: MIT.
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.
- `gltf-validator` 2.0.0-dev.3.10: Apache-2.0.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/lint-materials.mjs` (dependencias: `npm ci` en `.agents/`)
