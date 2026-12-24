---
name: mm-terrain-building-qa
description: 'Verificación de terreno, cimentaciones, puertas, escaleras, aceras y encuentros altimétricos. Priorizar datos cartográficos contrastados. Usar cuando: Edificios flotantes o enterrados, puertas y escaleras mal encajadas.'
metadata:
  category: cartografia
  agents: claude,astra
  version: 2.0.0
  status: actualizada
---


# mm-terrain-building-qa — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Inventariar CRS horizontal, datum vertical, unidades, origen local, resoluciones, fechas, licencias y referencias de cota. Comprobar transformación de coordenadas antes de modificar malla o edificios.
2. Muestrear terreno bajo huella, perímetro, entradas y escalones; registrar penetración, flotación, zócalos, discontinuidades y conflictos con rutas. Corregir anclajes y superficies conservando pendientes reales; no aplanar Viveiro ni modificar zonas verificadas para ocultar el defecto.
3. Recorrer cada zona intervenida a nivel de cámara jugable, inspeccionar colisiones y accesos, con prioridad a San Francisco, puente y edificios históricos. Validar geometría con tolerancias explícitas y reportar incertidumbre.

## Evidencia y aceptación

Mapa de incidencias, cotas antes/después, fuentes, capturas y pruebas de acceso; separar corregido, parcial y pendiente.

## Objetivo y alcance
Verificación de terreno, cimentaciones, puertas, escaleras, aceras y encuentros altimétricos. Priorizar datos cartográficos contrastados.

## Cuándo activar
Edificios flotantes o enterrados, puertas y escaleras mal encajadas.
## Ampliación técnica
1. Muestrear cota bajo cada arista de huella (no solo el centroide); tolerancia 5 cm en umbrales.
2. Comparar con `alturas.json`, `rasantes292.mjs` y MDT del IGN.
## Ejemplo en Misericordia Manager
Zona protegida Misericordia–puente: no alterar rasantes sin encargo.
## Errores habituales
- Alargar cimientos para tapar el error.

## Dependencias
- Ninguna externa.

## Fuentes oficiales
- Código y decisiones del propio repositorio.

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
