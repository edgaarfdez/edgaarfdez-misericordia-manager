---
name: mm-rapier-physics
description: "Prueba Rapier para física en el juego web o nativo: colisiones y personaje; no usar como sustituto de navmesh."
---

# Rapier — Misericordia Manager

Fuente de referencia: https://github.com/dimforge/rapier (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Identifica bindings oficiales compatibles con el stack real y selecciona versión fijada; evita añadir dos físicas activas.
2. Construye prueba aislada con cápsula, escaleras, aceras, muros y vehículos; define colliders, filtros, timestep y manejo de contactos.
3. Comprueba penetraciones, paso por puertas, pendientes y rendimiento; compara resultados con física previa o Jolt.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Prueba automatizada y jugable con métricas; adopción solo si mejora objetivos.
