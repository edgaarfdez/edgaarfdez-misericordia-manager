---
name: mm-sumo-traffic
description: "Eclipse SUMO para validar flujos, cruces, colas y circulación de Viveiro fuera del videojuego."
---

# Eclipse SUMO — Misericordia Manager

Fuente de referencia: https://github.com/eclipse-sumo/sumo (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Define una red a partir de vías y señalización contrastadas; marca datos desconocidos y evita presentar supuestos como observaciones.
2. Modela demanda y reglas de prioridad, pasos de peatones y semáforos; ejecuta escenarios con semilla y configuración registradas.
3. Compara tiempos, colas, bloqueos y recuperación; traduce hallazgos a reglas del juego sin integrar SUMO automáticamente.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Escenario reproducible, métricas de tráfico y correcciones propuestas con fuentes.
