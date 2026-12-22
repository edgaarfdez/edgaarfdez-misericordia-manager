---
name: mm-recast-navigation-js
description: "Navmesh peatonal web con Recast Navigation JS, rutas y multitudes; priorizar aceras, cruces, puertas y prevención de NPC bloqueados."
---

# Recast Navigation JS — Misericordia Manager

Fuente de referencia: https://github.com/isaac-mason/recast-navigation-js (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Extrae geometría transitable separada de calzadas y obstáculos; define radio, altura, pendiente y tamaño de agente.
2. Construye conexiones de pasos de peatones y puertas con reglas de espera y horarios en lógica externa; evita rutas por carretera.
3. Simula trayectos puente-centro, San Francisco y regreso a domicilios; detecta rutas inválidas, atascos, agentes inmóviles y cruces indebidos.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Pruebas reproducibles de rutas y multitudes, inspección visual y métricas de bloqueos.
