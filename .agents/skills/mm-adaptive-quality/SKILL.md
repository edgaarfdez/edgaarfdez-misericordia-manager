---
name: mm-adaptive-quality
description: Perfiles de calidad gráfica adaptativa con histéresis según frame time y dispositivo. Usar al diseñar ajustes bajo/medio/alto/ultra o al soportar equipos modestos.
metadata:
  category: rendimiento
  agents: astra
  version: 2.0.0
  status: nueva
---

# mm-adaptive-quality

## Objetivo y alcance
Mantener fluidez sin oscilar de nivel ni castigar el patrimonio cercano.
## Cuándo activar
Cambios en `quality()` de `world.js`, soporte móvil, nuevos efectos con coste.
## Procedimiento
1. Partir de los 4 niveles existentes (presupuesto de píxeles 0,63/1,1/2,2/3,6 M y sombras 512–3072).
2. Ordenar palancas por impacto visual: resolución → tamaño y frecuencia de sombras → reflejo de la ría → densidad de vegetación y NPC lejanos → distancia de LOD. La geometría de imágenes, tronos y capilla es lo último.
3. Decidir con p50/p90 de una ventana, descartando dt > 250 ms. Bajar rápido y subir despacio, duplicando la espera tras cada bajada (`scripts/governor.mjs`).
4. Respetar la elección manual: solo adaptar en modo auto.
5. Registrar cambios de nivel en el diagnóstico.
## Ejemplo en Misericordia Manager
Hoy el modo auto baja un nivel tras 6 fotogramas de más de 70 ms; no contempla el objetivo de 33 o 16,7 ms ni volver a subir en ese bloque de `frame()`. Propuesta para Astra: usar `governor({objetivo:33.3})` en móvil y `16.7` en PC.
## Errores habituales
- Subir y bajar cada pocos segundos (sin histéresis).
- Reasignar sombras o recompilar materiales en cada cambio y causar el propio tirón.
- Decidir solo por `hardwareConcurrency`.
## Validación
`node scripts/governor.mjs` y prueba en equipo real con limitación de CPU/GPU: converge en menos de 10 s y no oscila en 5 min.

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
- `scripts/governor.mjs` (dependencias: `npm ci` en `.agents/`)
