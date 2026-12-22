---
name: mm-terrain-building-qa
description: "Verificación de terreno, cimentaciones, puertas, escaleras, aceras y encuentros altimétricos. Priorizar datos cartográficos contrastados."
---

# mm-terrain-building-qa — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Inventariar CRS horizontal, datum vertical, unidades, origen local, resoluciones, fechas, licencias y referencias de cota. Comprobar transformación de coordenadas antes de modificar malla o edificios.
2. Muestrear terreno bajo huella, perímetro, entradas y escalones; registrar penetración, flotación, zócalos, discontinuidades y conflictos con rutas. Corregir anclajes y superficies conservando pendientes reales; no aplanar Viveiro ni modificar zonas verificadas para ocultar el defecto.
3. Recorrer cada zona intervenida a nivel de cámara jugable, inspeccionar colisiones y accesos, con prioridad a San Francisco, puente y edificios históricos. Validar geometría con tolerancias explícitas y reportar incertidumbre.

## Evidencia y aceptación

Mapa de incidencias, cotas antes/después, fuentes, capturas y pruebas de acceso; separar corregido, parcial y pendiente.
