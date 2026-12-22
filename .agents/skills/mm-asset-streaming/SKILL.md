---
name: mm-asset-streaming
description: "Optimización de mundo 3D, streaming de cuadrículas, LOD, texturas KTX2/Basis y memoria de recursos."
---

# mm-asset-streaming — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Inventariar mallas, materiales, texturas, draw calls, memoria, descargas y tiempos de decodificación; separar recursos compartidos de singulares. Confirmar soporte de cargadores, extensiones y navegadores.
2. Definir presupuestos por distancia, región y dispositivo. Evaluar instancing, meshoptimizer, glTF Transform, KTX2 y LOD en copias; preservar patrimonio singular y sus originales. Cargar regiones e interiores bajo demanda sin saltos visibles ni desaparición arbitraria de elementos.
3. Medir FPS y p95, descarga, GPU/memoria, tiempo de arranque y transiciones de cámara. Probar conexiones lentas, offline viable, descarga y liberación de regiones, compatibilidad de formatos y calidad visual.

## Evidencia y aceptación

Informe de métricas antes/después, capturas comparables, originales intactos, fallbacks y límites de dispositivo.
