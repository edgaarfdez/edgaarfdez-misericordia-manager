---
name: mm-motion-matching
description: Selección de pose por características (motion matching ligero) para locomoción. Usar solo si las transiciones por estados no bastan y hay datos suficientes.
metadata:
  category: animaciones
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-motion-matching

## Objetivo y alcance
Evaluar coste y beneficio antes de adoptar.
## Cuándo activar
Giros y frenadas poco naturales en el protagonista.
## Procedimiento
1. Primero agotar mezcla por velocidad y fase (ya disponible).
2. Extraer por fotograma: velocidad de raíz, trayectoria futura a 0,2/0,4/0,6 s, posición y velocidad de pies.
3. Normalizar y ponderar; penalizar el cambio de clip (`scripts/match.mjs`).
4. Buscar a 10 Hz, mezclar 0,15–0,25 s.
5. Solo el personaje jugador; NPC con máquina de estados.
## Ejemplo en Misericordia Manager
Con 29 clips de desplazamiento la base es pequeña: antes de matching faltan paradas y giros con varias velocidades.
## Errores habituales
- Creer que mejora sin datos de giros.
- Sin coste de continuidad (parpadeo entre clips).
- Características sin normalizar.
## Validación
Comparación ciega con la máquina de estados y coste por fotograma < 0,5 ms.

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
- `scripts/match.mjs` (dependencias: `npm ci` en `.agents/`)
