---
name: mm-meshoptimizer-assets
description: 'Simplificación y compresión de mallas con meshoptimizer; medir LOD y rendimiento sin perder detalle patrimonial. Usar cuando: Generar LOD o comprimir geometría.'
metadata:
  category: rendimiento
  agents: claude,astra
  version: 2.0.0
  status: actualizada
---


# meshoptimizer — Misericordia Manager

Fuente de referencia: https://github.com/zeux/meshoptimizer (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Inventaría triángulos, atributos, materiales y cuello de botella; confirma compatibilidad del pipeline y cargador.
2. Genera LOD o compresión en copias con parámetros registrados; preserva costuras, atributos, silueta y geometría distintiva.
3. Mide tamaño, tiempos de decodificación, FPS y error visual en distancias de cámara representativas.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

LOD o activos comprimidos con comparación medible y originales conservados.

## Objetivo y alcance
Simplificación y compresión de mallas con meshoptimizer; medir LOD y rendimiento sin perder detalle patrimonial.

## Cuándo activar
Generar LOD o comprimir geometría.
## Ampliación técnica
`await MeshoptSimplifier.ready`; `simplify(indices, posiciones, stride, objetivo, error, ['LockBorder'])`; con UV o normales usar `simplifyWithAttributes`. Revisar siluetas.
## Errores habituales
- Simplificar imágenes religiosas sin comparación visual.

## Dependencias
- `meshoptimizer` 1.3.0 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://github.com/zeux/meshoptimizer

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `meshoptimizer` 1.3.0: MIT.

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
