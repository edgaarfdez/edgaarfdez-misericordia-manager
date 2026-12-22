---
name: mm-traffic-integration
description: "Circulación urbana realista, integración de peatones y vehículos, prioridades de paso, aparcamiento y prevención de atascos."
---

# mm-traffic-integration — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Auditar red vial, carriles, sentido, intersecciones, geometría de aceras y pasos. Distinguir referencias verificadas y supuestos; no inventar semáforos ni señalización real. Separar navegación peatonal y de vehículos.
2. Modelar seguimiento de carril y distancia segura, prioridades, cesión, cruces, semáforos y reservas de intersección. Evitar bloqueo de cruces y paradas aleatorias. Aparcamiento con ocupación, maniobra, llegada/salida coherente y transiciones de ocupantes. Evaluar SUMO fuera del juego cuando resulte útil.
3. Medir colas, tiempo detenido y recuperación en diferentes demandas y horas; observar puente, casco, rotondas y accesos. Mantener población y tráfico: no eliminar agentes ni falsear continuidad para arreglar atascos.

## Evidencia y aceptación

Escenarios reproducibles, evidencias visuales, métricas comparadas y conflictos pendientes.
