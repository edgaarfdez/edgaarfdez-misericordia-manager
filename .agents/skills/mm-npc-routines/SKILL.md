---
name: mm-npc-routines
description: "Diseño de ciudadanos persistentes, actividades, rutinas sociales, navegación y recuperación de bloqueos. Usar al reparar NPC inmóviles o movimientos incoherentes."
---

# mm-npc-routines — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Auditar estados, horarios, destino, domicilio, ruta y movimiento del agente. Separar agenda, decisión, ruta y locomoción; conservar identificadores persistentes. Evaluar primero lógica existente, behavior trees, utility AI y Recast; Yuka es una opción de prueba, no una dependencia requerida.
2. Definir transiciones con precondiciones, timeout y motivo explícito. Esperar solo en situaciones justificadas; no dejar idle arbitrario en calle. Replanificar rutas agotadas o bloqueadas con presupuesto y backoff; no teletransportar ni reducir población para esconder errores. A partir de las 22:00, regresar a domicilios salvo excepción justificada; entradas y salidas coherentes y sin bucles.
3. Controlar separación local, colas, puertas, aceras y cruces autorizados. Usar simulaciones sembradas y observación real durante 24 horas virtuales; comprobar persistencia y diversidad de edades, actividades y grupos, sin inventar datos reales de personas.

## Evidencia y aceptación

Trazas de transiciones con motivos y métricas de inactividad, llegadas, cruces y recuperación. Documentar excepciones y fallos; no prometer cero errores si no se ha probado.
