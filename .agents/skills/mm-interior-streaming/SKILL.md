---
name: mm-interior-streaming
description: Carga y descarga de interiores accesibles (viviendas, capilla, templos) por proximidad y puerta, con histéresis. Usar al abrir interiores nuevos.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-interior-streaming

## Objetivo y alcance
Entrar sin tirones y liberar al salir.
## Cuándo activar
Nuevo interior, apertura lenta, memoria alta.
## Procedimiento
1. Manifiesto por interior: recursos, tamaño, portales, anclajes, cáscara exterior.
2. Precargar a ~30 m, descargar a ~45 m; cancelar si el jugador se aleja (`scripts/gate.mjs`).
3. Decodificar en worker; `compileAsync` antes de mostrar.
4. Mostrar un proxy, nunca un vacío.
5. Liberar con mm-memory-management; conservar estado persistente aparte.
6. Respetar el corte de cubiertas de la vista isométrica.
## Ejemplo en Misericordia Manager
`sincronizarCapilla(...)` y `modules/capilla-interior` son el caso actual; los bloqueos de precarga y primera apertura figuran en KNOWN_BUGS como prioritarios.
## Errores habituales
- Cargar todo al iniciar.
- Aplicar un recurso que llega después de haberlo cancelado.
- Umbral único que carga y descarga en la puerta.
## Validación
`node scripts/gate.mjs`; 10 entradas y salidas con memoria estable y sin tarea > 100 ms.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).

## Fuentes oficiales
- https://threejs.org/docs/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/gate.mjs` (dependencias: `npm ci` en `.agents/`)
