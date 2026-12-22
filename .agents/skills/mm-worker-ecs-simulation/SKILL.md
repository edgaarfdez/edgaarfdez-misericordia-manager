---
name: mm-worker-ecs-simulation
description: "Arquitectura de simulación web, Web Workers y ECS para mejorar rendimiento sin reescribir innecesariamente el motor."
---

# mm-worker-ecs-simulation — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Perfilar primero CPU, GPU, memoria y cola principal. Identificar responsabilidades, frecuencia de sistemas e invariantes; mantener el render separado de la simulación cuando convenga.
2. Prototipar partición por sistemas, paso fijo y mensajes versionados, presupuestos de actualización y estructuras compactas. Evaluar ECS o Web Workers solo si mejoran métricas. Conservar IDs, orden determinista, semillas, pausa y consistencia del reloj; evitar carreras y transferencias masivas.
3. Comparar con la base en cargas representativas, medir p95, latencia, memoria, errores y desincronización. Probar parada/reinicio del worker y recuperación de estado sin pérdida; no usar SharedArrayBuffer sin verificar aislamiento y compatibilidad.

## Evidencia y aceptación

Prototipo aislado, comparación cuantitativa, riesgos y decisión de adopción; conservar ruta de rollback.
