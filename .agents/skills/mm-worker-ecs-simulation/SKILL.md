---
name: mm-worker-ecs-simulation
description: 'Arquitectura de simulación web, Web Workers y ECS para mejorar rendimiento sin reescribir innecesariamente el motor. Usar cuando: Simulación que consume > 4 ms por fotograma o necesita separar datos de dibujo. Cubre también la arquitectura ECS.'
metadata:
  category: npc
  agents: astra
  version: 2.0.0
  status: actualizada
---


# mm-worker-ecs-simulation — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Perfilar primero CPU, GPU, memoria y cola principal. Identificar responsabilidades, frecuencia de sistemas e invariantes; mantener el render separado de la simulación cuando convenga.
2. Prototipar partición por sistemas, paso fijo y mensajes versionados, presupuestos de actualización y estructuras compactas. Evaluar ECS o Web Workers solo si mejoran métricas. Conservar IDs, orden determinista, semillas, pausa y consistencia del reloj; evitar carreras y transferencias masivas.
3. Comparar con la base en cargas representativas, medir p95, latencia, memoria, errores y desincronización. Probar parada/reinicio del worker y recuperación de estado sin pérdida; no usar SharedArrayBuffer sin verificar aislamiento y compatibilidad.

## Evidencia y aceptación

Prototipo aislado, comparación cuantitativa, riesgos y decisión de adopción; conservar ruta de rollback.

## Objetivo y alcance
Arquitectura de simulación web, Web Workers y ECS para mejorar rendimiento sin reescribir innecesariamente el motor.

## Cuándo activar
Simulación que consume > 4 ms por fotograma o necesita separar datos de dibujo. Cubre también la arquitectura ECS.
## Ampliación técnica
1. Medir primero; migrar un sistema (necesidades) antes que todos.
2. Componentes como datos serializables (posición, necesidades, agenda); sistemas puros; `miniplex` es opcional, arrays tipados bastan.
3. Worker autoritativo a 10 Hz; el hilo principal interpola. Instantáneas transferidas.
4. Guardado: serializar componentes, nunca mallas.
## Ejemplo en Misericordia Manager
`paseo32.js` mezcla vecinos, tráfico y dibujo: extraer la interfaz `gente.gente` como frontera.
## Errores habituales
- Reescribir todo de golpe; referencias a objetos three.js en componentes; orden de sistemas no determinista.

## Dependencias
- `miniplex` 2.0.0 — npm; versión y licencia leídas del registro el 24-12-2026 (último cambio en npm: 2023).

## Fuentes oficiales
- https://github.com/hmans/miniplex

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `miniplex` 2.0.0: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
