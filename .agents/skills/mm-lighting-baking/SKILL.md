---
name: mm-lighting-baking
description: Horneado de AO y lightmaps en Cycles y diseño de iluminación de interiores religiosos. Usar cuando la luz en tiempo real es cara o plana.
metadata:
  category: iluminacion
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-lighting-baking

## Objetivo y alcance
Luz indirecta creíble a coste casi nulo en ejecución.
## Cuándo activar
Interiores, retablos, velas, soportales.
## Procedimiento
1. Segundo canal UV sin solapes y con margen.
2. Cycles; hornear AO y luz difusa indirecta sin albedo (desactivar Color).
3. Denoise y margen de 4–8 px.
4. glTF transporta oclusión (rojo de ORM); el lightmap se asigna en código (`material.lightMap`, canal 1): entregar PNG/KTX2 y la instrucción a Astra.
5. Luces cálidas de velas y ventanas según referencia; guardar escena de horneado.
6. Variantes día/noche solo si se justifican.
## Ejemplo en Misericordia Manager
`scripts/bake-ao.py` hornea AO de prueba en CPU y comprueba contraste. En este entorno no hay GPU: resoluciones altas son lentas.
## Errores habituales
- UV solapadas (manchas).
- Hornear el albedo dentro del lightmap y duplicarlo.
- Hornear sombras de objetos que se mueven o de cubiertas retirables.
## Validación
Sin costuras ni fugas, comparación con y sin lightmap, tamaño de textura anotado.

## Dependencias
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.

## Fuentes oficiales
- https://docs.blender.org/api/current/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/bake-ao.py` (Python; `bpy` 5.3.1 o `numpy` según el caso)
