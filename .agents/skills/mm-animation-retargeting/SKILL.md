---
name: mm-animation-retargeting
description: Retargeting de capturas (CMU, Mixamo, Rokoko) al esqueleto común de 40 huesos en Blender o three.js. Usar al incorporar movimientos nuevos.
metadata:
  category: animaciones
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-animation-retargeting

## Objetivo y alcance
Trasladar rotaciones entre esqueletos con distinto reposo sin deslizar pies.
## Cuándo activar
Clip nuevo, cuerpo nuevo (niño, mayor), fuente de captura distinta.
## Procedimiento
1. Comprobar licencia de la fuente (ver referencia de licencias) y registrarla.
2. Aplicar escala y rotación a ambas armaduras; unidades en metros.
3. Mapa hueso a hueso explícito; dedos y torsiones aparte.
4. Transferir el giro respecto al reposo, de padres a hijos (`scripts/retarget.py`).
5. Raíz: escalar el desplazamiento por la relación de longitudes de pierna.
6. Corregir pies (bloqueo durante apoyo) y manos; hornear.
7. En Blender 5.x las acciones usan slots y capas: `Action.fcurves` ya no existe. Acceder por channelbags o usar `keyframe_insert`.
## Ejemplo en Misericordia Manager
La biblioteca de `claude/assets/animaciones-humanas` (143 clips, 7 cuerpos, capturas CMU) es la base; añadir clips allí con la misma convención (metros, Y arriba y frente +Z en glTF).
## Errores habituales
- Copiar cuaterniones locales sin compensar reposos.
- Ignorar el roll de los huesos.
- Usar la talla adulta en niños sin reescalar la raíz.
## Validación
`python scripts/retarget.py`; después lámina de poses, deslizamiento de pie < 2 cm y revisión en movimiento.

## Dependencias
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://docs.blender.org/api/current/
- https://threejs.org/docs/
- Mixamo: preguntas frecuentes en https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html (según las respuestas del foro de Adobe: uso integrado en juegos sí; redistribuir los archivos sueltos no). Releer antes de usar.
- Rokoko: https://rokoko.com/pricing/ y su plugin de Blender; los planes cambian, comprobar la licencia de cada clip.
- Rigify: incluido en Blender (módulo `rigify` presente en bpy 5.3.1).
- CMU Motion Capture: http://mocap.cs.cmu.edu/ (usada por la biblioteca; ver su ART_SOURCES.md).

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/retarget.py` (Python; `bpy` 5.3.1 o `numpy` según el caso)
