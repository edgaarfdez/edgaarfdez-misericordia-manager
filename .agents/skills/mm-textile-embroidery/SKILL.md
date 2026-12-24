---
name: mm-textile-embroidery
description: 'Tejidos, mantos, túnicas y bordados: trazado sobre referencia, relieve, mapas PBR y caída. Usar al modelar vestimentas de imágenes o cofrades.'
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-textile-embroidery

## Objetivo y alcance
Bordados reales, sin inventar motivos.
## Cuándo activar
Mantos, sayas, túnicas, capuces, estandartes.
## Procedimiento
1. Foto frontal de buena resolución; corregir perspectiva.
2. Trazar el motivo (vector o máscara); las zonas ilegibles quedan marcadas, no completadas.
3. Base color + máscara metálica (hilo de oro) + altura; normal con `scripts/mask-to-normal.py`.
4. Terciopelo: rugosidad alta y sheen si el motor lo admite (`MeshPhysicalMaterial`, caro: solo primer plano).
5. Geometría solo para pliegues y bordes; relieve fino en normal map.
6. Cofradía: túnicas y escudo según las decisiones aprobadas; escudos sin redibujar.
7. Prenda separable para inventario.
## Ejemplo en Misericordia Manager
La vestimenta procesional de la Clemencia debe coincidir con la apariencia oficial decidida por Edgar; las túnicas tienen 5 variantes y 6 tallas en su rama.
## Errores habituales
- Repetir un patrón genérico como bordado.
- Normal map invertido (convención DirectX).
- Terciopelo negro puro que se lee como silueta.
## Validación
`python scripts/mask-to-normal.py`, comparación con foto con luz rasante y aprobación.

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
- `scripts/mask-to-normal.py` (Python; `bpy` 5.3.1 o `numpy` según el caso)
