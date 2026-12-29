---
name: mm-architectural-reconstruction
description: Reconstrucción arquitectónica basada en evidencias, con nivel de certeza por elemento y comparación con fotografías. Usar al modelar o corregir edificios reales de Viveiro.
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: nueva
---

# mm-architectural-reconstruction

## Objetivo y alcance
Que cada elemento sea trazable a una fuente o quede marcado como hipótesis.
## Cuándo activar
Capilla, Porta de Carlos V, Santa María, San Francisco, fachadas y cubiertas.
## Procedimiento
1. Reunir fotos propias, panorámicas, PNOA/IGN (CC BY 4.0), Catastro y OSM (ODbL), anotando licencia.
2. Registro por elemento: id, certeza A (medido), B (visto en foto) o C (hipótesis) y fuentes. Validar con `scripts/check-evidence.mjs`.
3. Escalar con medidas contrastadas; sin medida, declarar escala estimada.
4. Modelar volumen → huecos → cantería → cubierta → detalle.
5. Superponer render y foto con la misma cámara; anotar discrepancias.
6. No añadir ni quitar vegetación, muros, escudos o ventanas sin evidencia.
## Ejemplo en Misericordia Manager
La infraestructura viaria ya usa certeza A/B/C por elemento: reutilizar el criterio en edificios.
## Errores habituales
- Simetrizar una fachada asimétrica.
- Copiar el detalle de otro edificio parecido.
- Subir fotos reales al repositorio público.
## Validación
Script sin errores, comparativas revisadas y aprobación de Edgar antes de llamarlo definitivo.

## Dependencias
- `bpy` 5.3.1 (Blender como módulo) — PyPI; versión y licencia leídas del registro el 24-12-2026; instalado y ejecutado aquí.
- COLMAP — repositorio accesible y licencia leída el 24-12-2026.

## Fuentes oficiales
- https://docs.blender.org/api/current/
- https://github.com/colmap/colmap
- IGN / CNIG: https://centrodedescargas.cnig.es/
- OpenStreetMap (ODbL): https://www.openstreetmap.org/copyright

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `bpy` 5.3.1 (Blender como módulo): GPL-3.0.
- COLMAP: BSD.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/check-evidence.mjs` (dependencias: `npm ci` en `.agents/`)
