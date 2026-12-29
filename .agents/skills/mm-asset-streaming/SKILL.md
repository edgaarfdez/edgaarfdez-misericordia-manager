---
name: mm-asset-streaming
description: 'Optimización de mundo 3D, streaming de cuadrículas, LOD, texturas KTX2/Basis y memoria de recursos. Usar cuando: Carga lenta, memoria alta, mapa nuevo, texturas grandes. Sustituye a una posible "world streaming": es la misma especialidad.'
metadata:
  category: rendimiento
  agents: astra,claude
  version: 2.0.0
  status: actualizada
---


# mm-asset-streaming — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Inventariar mallas, materiales, texturas, draw calls, memoria, descargas y tiempos de decodificación; separar recursos compartidos de singulares. Confirmar soporte de cargadores, extensiones y navegadores.
2. Definir presupuestos por distancia, región y dispositivo. Evaluar instancing, meshoptimizer, glTF Transform, KTX2 y LOD en copias; preservar patrimonio singular y sus originales. Cargar regiones e interiores bajo demanda sin saltos visibles ni desaparición arbitraria de elementos.
3. Medir FPS y p95, descarga, GPU/memoria, tiempo de arranque y transiciones de cámara. Probar conexiones lentas, offline viable, descarga y liberación de regiones, compatibilidad de formatos y calidad visual.

## Evidencia y aceptación

Informe de métricas antes/después, capturas comparables, originales intactos, fallbacks y límites de dispositivo.

## Objetivo y alcance
Optimización de mundo 3D, streaming de cuadrículas, LOD, texturas KTX2/Basis y memoria de recursos.

## Cuándo activar
Carga lenta, memoria alta, mapa nuevo, texturas grandes. Sustituye a una posible "world streaming": es la misma especialidad.
## Ampliación técnica
1. Cuadrícula: anillo activo, anillo precargado e histéresis de una celda; cola con prioridad por dirección de avance y `AbortController`.
2. Presupuesto por fotograma para instanciar y subir a GPU (≈4 ms); el resto espera.
3. Loaders: `GLTFLoader.setMeshoptDecoder`, `DRACOLoader`, `KTX2Loader.detectSupport(renderer)`; elegir meshopt **o** Draco por asset.
4. Object pooling de mallas de celda y descarga con mm-memory-management.
5. El HTML único (23 MB la compilación 0.38) obliga a proponer recursos externos antes de crecer.
## Ejemplo en Misericordia Manager
`city.update(f.x,f.z,v,level,f.radius)` y `city.active.size` en `world.js` son el punto de enganche.
## Errores habituales
- Cargar dos veces la misma celda; no cancelar peticiones obsoletas; un decodificador nuevo por archivo.

## Dependencias
- `three` 0.180.0 — npm; versión y licencia leídas del registro el 24-12-2026 (ya es dependencia del juego).
- `meshoptimizer` 1.3.0 — npm; versión y licencia leídas del registro el 24-12-2026.
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- Basis Universal / KTX-Software — repositorio accesible y licencia leída el 24-12-2026; binario no instalado.
- Draco — repositorio accesible y licencia leída el 24-12-2026.

## Fuentes oficiales
- https://threejs.org/docs/
- https://github.com/zeux/meshoptimizer
- https://gltf-transform.dev/
- https://github.com/KhronosGroup/KTX-Software
- https://github.com/google/draco

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `three` 0.180.0: MIT.
- `meshoptimizer` 1.3.0: MIT.
- `@gltf-transform/core` 4.5.1: MIT.
- Basis Universal / KTX-Software: Apache-2.0 (KTX-Software combina varias: ver su LICENSE.md).
- Draco: Apache-2.0.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
