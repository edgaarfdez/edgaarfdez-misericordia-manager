---
name: mm-gltf-transform
description: 'Optimización y validación de GLB/glTF con glTF Transform; no modificar originales de patrimonio. Usar cuando: Antes de entregar cualquier GLB.'
metadata:
  category: integracion
  agents: claude,astra
  version: 2.0.0
  status: actualizada
---


# glTF Transform — Misericordia Manager

Fuente de referencia: https://github.com/donmccurdy/glTF-Transform (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Inspecciona assets y tamaño de geometría, imágenes y animaciones; confirma extensiones soportadas por el cargador.
2. Crea copia, aplica transformaciones individualmente y registra comandos; evalúa deduplicación, cuantización, compresión y texturas según compatibilidad.
3. Compara antes y después en el motor: siluetas, bordados, materiales, animación, carga y memoria; valida el archivo.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

GLB optimizado, original intacto, métricas y comparación visual.

## Objetivo y alcance
Optimización y validación de GLB/glTF con glTF Transform; no modificar originales de patrimonio.

## Cuándo activar
Antes de entregar cualquier GLB.
## Ampliación técnica
1. `npx @gltf-transform/cli@4.5.1 inspect in.glb`, luego `optimize in.glb out.glb --compress meshopt --texture-compress webp`.
2. `optimize` puede fusionar y simplificar: desactivar (`--join false --simplify false --flatten false`) cuando haya anclajes o nombres que el juego lee.
3. `etc1s`/`uastc` requieren KTX-Software.
4. Validar y reimportar.
## Errores habituales
- Perder nodos vacíos de anclaje; comprimir dos veces.

## Dependencias
- `@gltf-transform/core` 4.5.1 — npm; versión y licencia leídas del registro el 24-12-2026.
- `gltf-validator` 2.0.0-dev.3.10 — npm; versión y licencia leídas del registro el 24-12-2026.
- Draco — repositorio accesible y licencia leída el 24-12-2026.
- Basis Universal / KTX-Software — repositorio accesible y licencia leída el 24-12-2026; binario no instalado.

## Fuentes oficiales
- https://gltf-transform.dev/
- https://github.com/KhronosGroup/glTF-Validator
- https://github.com/google/draco
- https://github.com/KhronosGroup/KTX-Software

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `@gltf-transform/core` 4.5.1: MIT.
- `gltf-validator` 2.0.0-dev.3.10: Apache-2.0.
- Draco: Apache-2.0.
- Basis Universal / KTX-Software: Apache-2.0 (KTX-Software combina varias: ver su LICENSE.md).

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
