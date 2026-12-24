---
name: mm-cross-agent-integration
description: 'Entrega de assets entre Claude y Astra: manifiesto, ids, ejes, anclajes, estados y ramas. Usar al entregar o recibir recursos.'
metadata:
  category: integracion
  agents: claude,astra
  version: 2.0.0
  status: nueva
---

# mm-cross-agent-integration

## Objetivo y alcance
Integrar sin interpretar ni reconstruir.
## Cuándo activar
Cada entrega gráfica y cada integración.
## Procedimiento
1. Rama propia `claude/...`; no tocar `main`, ramas de Astra ni de recuperación.
2. Ficha por recurso: id estable, versión, archivos, ejes (Y arriba, metros), pivote, LOD, texturas, anclajes, dependencias, pruebas.
3. Estados separados: modelado, optimizado, exportado, validado, entregado, integrado, probado en juego.
4. Manifiesto SHA-256 con `scripts/manifest.mjs`; el receptor verifica.
5. Sustitución por identificador, no por ruta escrita en código.
6. Antes de publicar: el repositorio es público; sin fotos privadas, maestros no autorizados ni secretos.
## Ejemplo en Misericordia Manager
Según el informe maestro del 24-12-2026, de los paquetes gráficos recientes Astra 0.38 solo integra las piezas de la Capilla 2.0: una entrega no es una integración.
## Errores habituales
- Entregar solo capturas.
- Sobrescribir el archivo anterior.
- Declarar "hecho" sin decir en qué estado.
## Validación
`node scripts/manifest.mjs --selftest` y reimportación del GLB por el receptor.

## Dependencias
- `gltf-validator` 2.0.0-dev.3.10 — npm; versión y licencia leídas del registro el 24-12-2026.
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://github.com/KhronosGroup/glTF-Validator
- https://gltf-transform.dev/

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `gltf-validator` 2.0.0-dev.3.10: Apache-2.0.
- `@gltf-transform/core` 4.5.1: MIT.

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/manifest.mjs` (dependencias: `npm ci` en `.agents/`)
