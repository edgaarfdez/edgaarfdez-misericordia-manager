---
name: mm-religious-sculpture
description: Escultura religiosa digital, anatomía, proporciones, policromía, madera tallada, metales y dorados. Usar con el Ecce-Homo, la Clemencia, San Juan, la Magdalena o el retablo.
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-religious-sculpture

## Objetivo y alcance
Fidelidad a la imagen concreta; nunca una figura genérica.
## Cuándo activar
Cualquier trabajo sobre una imagen o su policromía.
## Procedimiento
1. Referencias múltiples con focal conocida; calibrar cámaras antes de ajustar la malla, no a la vez.
2. Mantener simetría base y añadir asimetrías solo observadas; no ajustar vértice a vértice libremente.
3. Comparar proporciones (`scripts/ratios.mjs`) además de superponer siluetas.
4. Policromía en textura base; desgaste y brillo en roughness solo si se ven. Dorado: metal con color propio; madera policromada: dieléctrico.
5. Maestro de alta resolución intacto; derivados LOD horneados.
6. Separar coronas, potencias y vestimentas.
7. Declarar nucas, espaldas y zonas sin foto. No usar IA generativa para rostros, escudos o bordados.
## Ejemplo en Misericordia Manager
El Ecce-Homo real está de pie, inclinado y apoyado en la columna; el modelo sentado del juego es un error documentado. En San Juan/Magdalena v2 el ajuste libre rompió la simetría (hasta 13 mm) y la v3 lo corrigió.
## Errores habituales
- Embellecer o rejuvenecer el rostro.
- Iluminar la textura con sombras de la foto.
- Aprobar solo desde la vista frontal.
## Validación
Vistas comparadas a varios ángulos, tabla de desviaciones y visto bueno expreso de Edgar.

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
- `scripts/ratios.mjs` (dependencias: `npm ci` en `.agents/`)
