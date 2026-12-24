---
name: mm-visual-regression
description: Regresión visual de escenas 3D con capturas deterministas y comparación por píxel. Usar antes de aceptar cambios de materiales, LOD, luces o geometría.
metadata:
  category: calidad
  agents: claude,astra
  version: 2.0.0
  status: nueva
---

# mm-visual-regression

## Objetivo y alcance
Detectar cambios no intencionados. No sustituye la revisión humana.
## Cuándo activar
Optimizaciones, integración de assets, actualización de three.js.
## Procedimiento
1. Fijar cámara, hora, semilla, resolución, nivel y GPU/SwiftShader.
2. Parar animaciones y agua o fijar su tiempo.
3. Capturar base desde el commit anterior y nueva desde el actual, en la misma máquina.
4. `node scripts/diff.mjs base.png nueva.png dif.png 0.002`.
5. Revisar cada diferencia; actualizar base solo con motivo.
## Ejemplo en Misericordia Manager
Encuadres mínimos: capilla exterior, interior hacia el retablo, puente, Praza Maior, atlas completo.
## Errores habituales
- Comparar capturas de GPU distintas.
- Umbral tan alto que no detecta una puerta desaparecida.
- Aceptar la nueva base sin mirar.
## Validación
`node scripts/diff.mjs --selftest`; dos capturas del mismo commit dan ratio 0.

## Dependencias
- `playwright` 1.66.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- `pixelmatch` 8.0.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://playwright.dev/docs/intro
- https://github.com/mapbox/pixelmatch

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `playwright` 1.66.1: Apache-2.0.
- `pixelmatch` 8.0.0: ISC.

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/diff.mjs` (dependencias: `npm ci` en `.agents/`)
