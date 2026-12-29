---
name: mm-photorealistic-interiors
description: Modelado y composición de interiores fotorrealistas con escala, texel density, color y cámaras comparables. Usar en capilla, sacristía, Casa de Hermandad y templos.
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-photorealistic-interiors

## Objetivo y alcance
Interior reconocible por quien conoce el real.
## Cuándo activar
Producción o revisión de un interior.
## Procedimiento
1. Panorámicas 360 como referencia de disposición; no se proyectan como textura definitiva sin revisar permisos y sombras.
2. Escala real; `scripts/check-scale.py escena.blend` para detectar escalas sin aplicar y densidad desigual.
3. Densidad por importancia: retablo e imágenes > zócalo > techo.
4. Color: AgX o el tone mapping del motor; comparar en ambos (el juego usa `NeutralToneMapping`).
5. Piezas separadas: bóveda, coro, reja, retablo, mobiliario.
6. Luz según mm-lighting-baking.
## Ejemplo en Misericordia Manager
Capilla de la Misericordia: pavimento, bóveda con despiece pintado, coro alto, reja, retablo y sacristía; trabajar por fases con aprobación.
## Errores habituales
- Dar un render de Cycles como si fuera el juego.
- Suelos con z-fighting por caras coplanarias.
- Inventar mobiliario para llenar.
## Validación
Render desde la posición de la panorámica junto a la foto y captura en el motor.

## Dependencias
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.

## Fuentes oficiales
- https://docs.blender.org/api/current/
- OpenColorIO: https://github.com/AcademySoftwareFoundation/OpenColorIO — Blender ya lo integra; no instalar aparte.
- Open3D (MIT) y MeshLab (GPL-3.0) para limpiar nubes y mallas: https://github.com/isl-org/Open3D · https://github.com/cnr-isti-vclab/meshlab

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/check-scale.py` (Python; `bpy` 5.3.1 o `numpy` según el caso)
