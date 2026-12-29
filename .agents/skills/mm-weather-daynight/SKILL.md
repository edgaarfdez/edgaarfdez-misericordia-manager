---
name: mm-weather-daynight
description: Ciclo día/noche, posición solar de Viveiro, meteorología y superficies mojadas. Usar al ajustar cielo, sol, lluvia, niebla o ventanas nocturnas.
metadata:
  category: iluminacion
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-weather-daynight

## Objetivo y alcance
Ambiente coherente con la latitud real y barato de actualizar.
## Cuándo activar
Cambios en `ambiente31.js`, horarios visuales, iluminación nocturna.
## Procedimiento
1. Sol: `scripts/sol.mjs` (43,66 N, 7,59 O) a partir de la fecha y hora de juego en UTC; convertir azimut al sistema de ejes de la escena y documentar dónde está el norte.
2. Interpolar luz, cielo y niebla con curvas por elevación solar, no por hora fija.
3. Mover la sombra solo cuando el sol cambie > 0,5°.
4. Lluvia: partículas alrededor de la cámara; mojado = bajar roughness y oscurecer albedo de pavimentos con un factor global.
5. Meteorología como máquina de estados con semilla y transiciones de minutos, persistida en el guardado.
6. Ventanas y farolas por emisivo en lote, con encendido escalonado.
## Ejemplo en Misericordia Manager
A mediodía del solsticio de junio la elevación ronda 69,8°; en diciembre es baja y alarga sombras sobre la ribera. Para procesiones, usar la fecha del acto aprobada, sin extrapolar horarios de otro año.
## Errores habituales
- Sol naciendo por el norte en invierno por signo de ejes.
- Una luz por farola.
- Lluvia que atraviesa cubiertas e interiores.
## Validación
`node scripts/sol.mjs` y capturas a 4 horas y 2 estaciones con mismo encuadre.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://threejs.org/docs/
- NOAA Solar Calculator: https://gml.noaa.gov/grad/solcalc/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/sol.mjs` (dependencias: `npm ci` en `.agents/`)
